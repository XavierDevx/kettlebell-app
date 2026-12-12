import { describe, expect, it } from "vitest";
import { computeSkeleton, LIMB } from "./geometry";
import type { Pose, Vec } from "./geometry";
import { animationPeriod, animationProgress, lerpPose, lerpSequence } from "./interpolate";
import { PHASE_WEIGHTS, POSE_DRAWINGS } from "./poses";

const near = (a: Vec, b: Vec) =>
  Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;

describe("lerpPose", () => {
  it("returns the first pose at t=0 and the second at t=1 for every drawing", () => {
    for (const [id, poses] of Object.entries(POSE_DRAWINGS)) {
      const a = poses[0]!;
      const b = poses[poses.length - 1]!;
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
    const [a, b] = POSE_DRAWINGS["kb-goblet-squat"] as [Pose, Pose];
    const mid = lerpPose(a, b, 0.5);
    expect(mid.hip[0]).toBeCloseTo((a.hip[0] + b.hip[0]) / 2, 6);
    expect(mid.hip[1]).toBeCloseTo((a.hip[1] + b.hip[1]) / 2, 6);
  });

  it("keeps every joint finite and inside the drawing area through the whole motion", () => {
    for (const [id, poses] of Object.entries(POSE_DRAWINGS)) {
      for (let step = 0; step <= 60; step++) {
        const u = step / 60;
        const sk = computeSkeleton(lerpSequence(poses, u));
        const points: Vec[] = [
          sk.hip, sk.shoulder, sk.head, sk.nearKnee, sk.nearAnkle, sk.nearElbow,
          sk.nearWrist, ...sk.bells.map((bell) => bell.center),
          ...(sk.far ? [sk.far.knee, sk.far.ankle, sk.far.elbow, sk.far.wrist].filter((p): p is Vec => !!p) : []),
        ];
        for (const [x, y] of points) {
          expect(Number.isFinite(x) && Number.isFinite(y), id).toBe(true);
          expect(x, `${id} u=${u} x=${x}`).toBeGreaterThan(0);
          expect(x, `${id} u=${u} x=${x}`).toBeLessThan(200);
          expect(y, `${id} u=${u} y=${y}`).toBeGreaterThan(-10);
          expect(y, `${id} u=${u} y=${y}`).toBeLessThan(130);
        }
      }
    }
  });

  it("draws a far limb that exists in only one frame without losing it", () => {
    const [a, b] = POSE_DRAWINGS["kb-deadbug-pullover"] as [Pose, Pose];
    expect(a.farFoot).toBeUndefined();
    expect(b.farFoot).toBeDefined();
    expect(computeSkeleton(lerpPose(a, b, 0.5)).far?.ankle).toBeDefined();
  });
});

describe("smoothness", () => {
  const joints = (pose: Pose): Vec[] => {
    const sk = computeSkeleton(pose);
    return [
      sk.hip, sk.shoulder, sk.head, sk.nearKnee, sk.nearAnkle, sk.nearElbow, sk.nearWrist,
      ...(sk.far ? [sk.far.knee, sk.far.ankle, sk.far.elbow, sk.far.wrist].filter((p): p is Vec => !!p) : []),
    ];
  };

  it("never moves a joint abruptly between two nearby instants of any animation", () => {
    const steps = 200;
    const jumps: string[] = [];
    for (const [id, poses] of Object.entries(POSE_DRAWINGS)) {
      const weights = PHASE_WEIGHTS[id];
      let previous = joints(lerpSequence(poses, 0, weights));
      for (let i = 1; i <= steps; i++) {
        const current = joints(lerpSequence(poses, i / steps, weights));
        current.forEach((point, j) => {
          const jump = Math.hypot(point[0] - previous[j]![0], point[1] - previous[j]![1]);
          if (jump >= 10) jumps.push(`${id} u=${i / steps} articulación ${j}: ${jump.toFixed(1)}`);
        });
        previous = current;
      }
    }
    expect(jumps).toEqual([]);
  });
});

describe("reach", () => {
  it("never asks a hand or a foot to be farther than its limb can stretch", () => {
    const tooFar: string[] = [];
    for (const [id, poses] of Object.entries(POSE_DRAWINGS)) {
      poses.forEach((pose, index) => {
        const sk = computeSkeleton(pose);
        const check = (from: Vec, to: Vec | undefined, max: number, name: string) => {
          if (!to) return;
          const d = Math.hypot(to[0] - from[0], to[1] - from[1]);
          if (d > max + 0.5) tooFar.push(`${id} pose ${index + 1}: ${name} a ${d.toFixed(1)} (máx ${max})`);
        };
        check(sk.shoulder, pose.nearHand, LIMB.upperArm + LIMB.forearm, "mano cercana");
        check(sk.shoulder, pose.farHand, LIMB.upperArm + LIMB.forearm, "mano lejana");
        check(pose.hip, pose.nearFoot, LIMB.thigh + LIMB.shin, "pie cercano");
        check(pose.hip, pose.farFoot, LIMB.thigh + LIMB.shin, "pie lejano");
      });
    }
    expect(tooFar).toEqual([]);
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

describe("lerpSequence", () => {
  const poses = POSE_DRAWINGS["kb-turkish-getup"]!;

  it("passes exactly through every keyframe, at the cumulative weight of its phases", () => {
    expect(poses.length).toBeGreaterThanOrEqual(5);
    const weights = PHASE_WEIGHTS["kb-turkish-getup"]!;
    const total = weights.reduce((a, b) => a + b, 0);
    poses.forEach((pose, index) => {
      const elapsed = weights.slice(0, index).reduce((a, b) => a + b, 0);
      const sk = computeSkeleton(lerpSequence(poses, elapsed / total, weights));
      expect(near(sk.hip, pose.hip), `fase ${index + 1}`).toBe(true);
      expect(near(sk.nearWrist, computeSkeleton(pose).nearWrist), `mano fase ${index + 1}`).toBe(true);
    });
  });

  it("clamps outside 0..1 and equals lerpPose for two keyframes", () => {
    expect(near(computeSkeleton(lerpSequence(poses, -1)).hip, poses[0]!.hip)).toBe(true);
    expect(near(computeSkeleton(lerpSequence(poses, 2)).hip, poses[poses.length - 1]!.hip)).toBe(true);
    const [a, b] = POSE_DRAWINGS["kb-goblet-squat"] as [Pose, Pose];
    expect(near(lerpSequence([a, b], 0.3).hip, lerpPose(a, b, 0.3).hip)).toBe(true);
  });
});

describe("PHASE_WEIGHTS", () => {
  it("gives every weighted exercise one positive weight per phase", () => {
    for (const [id, weights] of Object.entries(PHASE_WEIGHTS)) {
      expect(weights, id).toHaveLength(POSE_DRAWINGS[id]!.length - 1);
      weights.forEach((w) => expect(w).toBeGreaterThan(0));
    }
  });

  it("spends proportionally more time on a heavier phase", () => {
    const [a, b, c] = POSE_DRAWINGS["kb-clean-and-press"]!.slice(0, 3) as [Pose, Pose, Pose];
    // pesos 1 y 3: el primer tramo termina al 25 % del recorrido
    const sk = computeSkeleton(lerpSequence([a, b, c], 0.25, [1, 3]));
    expect(near(sk.hip, b.hip)).toBe(true);
  });
});

describe("animationPeriod", () => {
  it("lasts 2.8 s for two poses and longer with more phases", () => {
    expect(animationPeriod(2)).toBe(2800);
    expect(animationPeriod(6)).toBeGreaterThan(animationPeriod(3));
    expect(animationPeriod(6)).toBeLessThanOrEqual(12000);
  });
});
