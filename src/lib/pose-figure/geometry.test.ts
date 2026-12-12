import { describe, expect, it } from "vitest";
import { KETTLEBELL_EXERCISES } from "@/domain/kettlebell-exercises";
import { LIMB, computeSkeleton, solveTwoBone } from "./geometry";
import type { Vec } from "./geometry";
import { POSE_DRAWINGS } from "./poses";

const dist = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe("solveTwoBone", () => {
  it("keeps both segment lengths and reaches a reachable target", () => {
    const root: Vec = [100, 70];
    const target: Vec = [110, 110];
    for (const bend of [1, -1] as const) {
      const { joint, end } = solveTwoBone(root, target, 24, 24, bend);
      expect(dist(root, joint)).toBeCloseTo(24, 5);
      expect(dist(joint, end)).toBeCloseTo(24, 5);
      expect(dist(end, target)).toBeLessThan(1e-6);
    }
  });

  it("extends straight toward an unreachable target without NaN", () => {
    const { joint, end } = solveTwoBone([0, 0], [200, 0], 24, 24, 1);
    expect(Number.isFinite(joint[0]) && Number.isFinite(end[0])).toBe(true);
    expect(dist([0, 0], end)).toBeLessThanOrEqual(48);
    expect(end[0]).toBeGreaterThan(47);
  });

  it("bends the knee forward (larger x) for bend=1 and backward for -1", () => {
    const fwd = solveTwoBone([100, 70], [100, 110], 24, 24, 1).joint;
    const back = solveTwoBone([100, 70], [100, 110], 24, 24, -1).joint;
    expect(fwd[0]).toBeGreaterThan(100);
    expect(back[0]).toBeLessThan(100);
  });
});

describe("pose drawings", () => {
  it("cover every exercise in the catalog", () => {
    for (const ex of KETTLEBELL_EXERCISES) {
      expect(POSE_DRAWINGS[ex.id], `falta dibujo de ${ex.id}`).toBeDefined();
    }
  });

  it("only reference exercises that exist", () => {
    const ids = new Set(KETTLEBELL_EXERCISES.map((e) => e.id));
    for (const id of Object.keys(POSE_DRAWINGS)) expect(ids.has(id)).toBe(true);
  });

  it("keep every joint finite and inside the drawing area", () => {
    for (const [id, frames] of Object.entries(POSE_DRAWINGS)) {
      expect(frames.length, id).toBeGreaterThanOrEqual(2);
      for (const pose of frames) {
        const sk = computeSkeleton(pose);
        const points: Vec[] = [
          sk.hip, sk.shoulder, sk.head, sk.nearKnee, sk.nearAnkle, sk.nearToe,
          sk.nearElbow, sk.nearWrist,
          ...(sk.far ? [sk.far.knee, sk.far.ankle, sk.far.toe].filter((p): p is Vec => !!p) : []),
          ...sk.bells.map((b) => b.center),
        ];
        for (const [x, y] of points) {
          expect(Number.isFinite(x) && Number.isFinite(y), id).toBe(true);
          expect(x, `${id} x=${x}`).toBeGreaterThan(0);
          expect(x, `${id} x=${x}`).toBeLessThan(200);
          expect(y, `${id} y=${y}`).toBeGreaterThan(-10);
          expect(y, `${id} y=${y}`).toBeLessThan(130);
        }
        expect(LIMB.thigh).toBeGreaterThan(0);
      }
    }
  });

  it("make every consecutive pair of poses visibly different", () => {
    for (const [id, poses] of Object.entries(POSE_DRAWINGS)) {
      for (let i = 1; i < poses.length; i++) {
        const sa = computeSkeleton(poses[i - 1]!);
        const sb = computeSkeleton(poses[i]!);
        const moved =
          dist(sa.hip, sb.hip) + dist(sa.nearWrist, sb.nearWrist) + dist(sa.nearAnkle, sb.nearAnkle) +
          (sa.far?.ankle && sb.far?.ankle ? dist(sa.far.ankle, sb.far.ankle) : 0) +
          (sa.far?.wrist && sb.far?.wrist ? dist(sa.far.wrist, sb.far.wrist) : 0) +
          Math.abs(poses[i]!.torso - poses[i - 1]!.torso) / 4;
        expect(moved, `${id}: fase ${i} y ${i + 1} casi iguales`).toBeGreaterThan(8);
      }
    }
  });
});
