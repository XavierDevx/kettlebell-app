import { describe, expect, it } from "vitest";
import { computeSkeleton } from "./geometry";
import type { Vec } from "./geometry";
import { animationProgress, lerpPose } from "./interpolate";
import { POSE_DRAWINGS } from "./poses";

const near = (a: Vec, b: Vec) =>
  Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;

describe("lerpPose", () => {
  it("returns the first pose at t=0 and the second at t=1 for every drawing", () => {
    for (const [id, [a, b]] of Object.entries(POSE_DRAWINGS)) {
      const s0 = computeSkeleton(lerpPose(a, b, 0));
      const sa = computeSkeleton(a);
      const s1 = computeSkeleton(lerpPose(a, b, 1));
      const sb = computeSkeleton(b);
      expect(near(s0.nearWrist, sa.nearWrist), `${id} t=0 mano`).toBe(true);
      expect(near(s0.nearAnkle, sa.nearAnkle), `${id} t=0 pie`).toBe(true);
      expect(near(s1.nearWrist, sb.nearWrist), `${id} t=1 mano`).toBe(true);
      expect(near(s1.hip, sb.hip), `${id} t=1 cadera`).toBe(true);
    }
  });

  it("moves the hip to the midpoint at t=0.5", () => {
    const [a, b] = POSE_DRAWINGS["kb-goblet-squat"]!;
    const mid = lerpPose(a, b, 0.5);
    expect(mid.hip[0]).toBeCloseTo((a.hip[0] + b.hip[0]) / 2, 6);
    expect(mid.hip[1]).toBeCloseTo((a.hip[1] + b.hip[1]) / 2, 6);
  });

  it("keeps every joint finite and inside the drawing area through the whole motion", () => {
    for (const [id, [a, b]] of Object.entries(POSE_DRAWINGS)) {
      for (let step = 0; step <= 20; step++) {
        const sk = computeSkeleton(lerpPose(a, b, step / 20));
        const points: Vec[] = [
          sk.hip, sk.shoulder, sk.head, sk.nearKnee, sk.nearAnkle, sk.nearElbow,
          sk.nearWrist, ...sk.bells.map((bell) => bell.center),
          ...(sk.far ? [sk.far.knee, sk.far.ankle, sk.far.elbow, sk.far.wrist].filter((p): p is Vec => !!p) : []),
        ];
        for (const [x, y] of points) {
          expect(Number.isFinite(x) && Number.isFinite(y), id).toBe(true);
          expect(x, `${id} t=${step / 20} x=${x}`).toBeGreaterThan(0);
          expect(x, `${id} t=${step / 20} x=${x}`).toBeLessThan(200);
          expect(y, `${id} t=${step / 20} y=${y}`).toBeGreaterThan(-10);
          expect(y, `${id} t=${step / 20} y=${y}`).toBeLessThan(130);
        }
      }
    }
  });

  it("draws a far limb that exists in only one frame without losing it", () => {
    const [a, b] = POSE_DRAWINGS["kb-deadbug-pullover"]!;
    expect(a.farFoot).toBeUndefined();
    expect(b.farFoot).toBeDefined();
    expect(computeSkeleton(lerpPose(a, b, 0.5)).far?.ankle).toBeDefined();
  });
});

describe("animationProgress", () => {
  it("goes 0 → 1 → 0, holding at both ends, and loops", () => {
    expect(animationProgress(0)).toBe(0);
    expect(animationProgress(2800 * 0.45)).toBe(1);
    expect(animationProgress(2800 * 0.95)).toBe(0);
    expect(animationProgress(2800 * 1.45)).toBe(1);
  });

  it("moves monotonically on the way out and stays within 0..1", () => {
    let previous = -1;
    for (let ms = 0; ms <= 2800 * 0.4; ms += 40) {
      const value = animationProgress(ms);
      expect(value).toBeGreaterThanOrEqual(previous);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
      previous = value;
    }
  });
});
