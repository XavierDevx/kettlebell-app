import { defaultToe, shoulderOf, toRotationalBend } from "./geometry";
import type { Pose, PoseBell, Vec } from "./geometry";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Interpola ángulos en grados por el camino más corto (p. ej. -90° → 180° gira 90°, no 270°). */
const lerpAngle = (a: number, b: number, t: number) => {
  const delta = ((((b - a) % 360) + 540) % 360) - 180;
  return a + delta * t;
};

/**
 * El sentido de doblado se interpola de forma continua y en la convención
 * rotacional: si cambia de lado, el miembro se endereza al cruzar en vez de
 * saltar, y tampoco salta al pasar por la horizontal.
 */
function lerpLimbBend(
  rootA: Vec, targetA: Vec, bendA: number | undefined,
  rootB: Vec, targetB: Vec, bendB: number | undefined,
  t: number
): number {
  return lerp(
    toRotationalBend(rootA, targetA, bendA ?? 1),
    toRotationalBend(rootB, targetB, bendB ?? 1),
    t
  );
}

const smoothstep = (x: number) => x * x * (3 - 2 * x);

/** Duración de un ciclo completo (ida y vuelta) en milisegundos. */
const ANIMATION_PERIOD_MS = 2800;

/** Duración del ciclo: 2,8 s con dos poses y 1,8 s más por cada fase extra. */
export function animationPeriod(poseCount: number): number {
  return ANIMATION_PERIOD_MS + Math.max(0, poseCount - 2) * 1800;
}

/**
 * Progreso 0..1 entre la posición inicial y la final para un tiempo dado.
 * Ciclo: ida (40 %), pausa arriba (10 %), vuelta (40 %), pausa abajo (10 %).
 */
export function animationProgress(elapsedMs: number, period = ANIMATION_PERIOD_MS): number {
  const phase = (((elapsedMs / period) % 1) + 1) % 1;
  if (phase < 0.4) return smoothstep(phase / 0.4);
  if (phase < 0.5) return 1;
  if (phase < 0.9) return 1 - smoothstep((phase - 0.5) / 0.4);
  return 0;
}

function lerpBells(a: readonly PoseBell[], b: readonly PoseBell[], t: number): PoseBell[] {
  const compatible =
    a.length === b.length && a.every((bell, i) => bell.hand === b[i]!.hand);
  if (!compatible) return [...(t < 0.5 ? a : b)];
  return a.map((bell, i) => ({
    hand: bell.hand,
    offset: lerpV(bell.offset, b[i]!.offset, t),
  }));
}

/**
 * Pose intermedia entre `a` (t=0) y `b` (t=1). Un miembro lejano que solo
 * existe en una de las poses parte de la posición del miembro cercano (queda
 * oculto detrás), así que aparece y desaparece sin saltos.
 */
export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const pick = <T>(x: T, y: T): T => (t < 0.5 ? x : y);

  const hasFarFoot = a.farFoot !== undefined || b.farFoot !== undefined;
  const hasFarHand = a.farHand !== undefined || b.farHand !== undefined;
  const aFarFoot = a.farFoot ?? a.nearFoot;
  const bFarFoot = b.farFoot ?? b.nearFoot;

  return {
    hip: lerpV(a.hip, b.hip, t),
    torso: lerpAngle(a.torso, b.torso, t),
    nearFoot: lerpV(a.nearFoot, b.nearFoot, t),
    nearHand: lerpV(a.nearHand, b.nearHand, t),
    nearToe: lerpV(
      a.nearToe ?? defaultToe(a.nearFoot),
      b.nearToe ?? defaultToe(b.nearFoot),
      t
    ),
    farFoot: hasFarFoot ? lerpV(aFarFoot, bFarFoot, t) : undefined,
    farToe: hasFarFoot
      ? lerpV(a.farToe ?? defaultToe(aFarFoot), b.farToe ?? defaultToe(bFarFoot), t)
      : undefined,
    farHand: hasFarHand
      ? lerpV(a.farHand ?? a.nearHand, b.farHand ?? b.nearHand, t)
      : undefined,
    bendMode: "rotational",
    nearKnee: lerpLimbBend(a.hip, a.nearFoot, a.nearKnee, b.hip, b.nearFoot, b.nearKnee, t),
    farKnee: lerpLimbBend(a.hip, aFarFoot, a.farKnee, b.hip, bFarFoot, b.farKnee, t),
    nearElbow: lerpLimbBend(
      shoulderOf(a), a.nearHand, a.nearElbow, shoulderOf(b), b.nearHand, b.nearElbow, t
    ),
    farElbow: lerpLimbBend(
      shoulderOf(a), a.farHand ?? a.nearHand, a.farElbow,
      shoulderOf(b), b.farHand ?? b.nearHand, b.farElbow, t
    ),
    bells: lerpBells(a.bells ?? [], b.bells ?? [], t),
    bench: pick(a.bench, b.bench),
  };
}

/**
 * Pose en la posición `u` (0..1) de una secuencia de poses clave. Sin
 * `weights` reparte el tiempo a partes iguales; con `weights` (uno por tramo,
 * mayor = más lento) las fases pesadas duran proporcionalmente más.
 */
export function lerpSequence(
  poses: readonly Pose[],
  u: number,
  weights?: readonly number[]
): Pose {
  if (poses.length === 1) return poses[0]!;
  const segments = poses.length - 1;
  const w = weights && weights.length === segments ? weights : Array<number>(segments).fill(1);
  const total = w.reduce((a, b) => a + b, 0);
  let remaining = Math.min(Math.max(u, 0), 1) * total;
  for (let i = 0; i < segments; i++) {
    if (remaining <= w[i]! || i === segments - 1) {
      return lerpPose(poses[i]!, poses[i + 1]!, Math.min(remaining / w[i]!, 1));
    }
    remaining -= w[i]!;
  }
  return poses[poses.length - 1]!;
}
