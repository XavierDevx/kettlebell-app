/** Geometría 2D de una figura de palitos (vista lateral o frontal) con cinemática inversa. */

export type Vec = readonly [number, number];
/** Sentido de doblado: 1 / -1 son los dos lados; los valores intermedios (animación) enderezan el miembro al cruzar. */
export type Bend = number;

export const LIMB = {
  thigh: 24,
  shin: 24,
  upperArm: 17,
  forearm: 16,
  torso: 34,
  headRadius: 7,
} as const;

export interface PoseBell {
  hand: "near" | "far";
  /** Desplazamiento del centro de la pesa respecto a la muñeca. */
  offset: Vec;
}

/**
 * Pose en coordenadas absolutas de un lienzo de 200×(-10..130); el suelo está en y=124.
 * Ángulo del torso: 0 = abajo, 90 = hacia delante (+x), 180 = arriba, -90 = hacia atrás.
 * `bend`: 1 dobla rodilla/codo hacia +x (o hacia abajo si el miembro es horizontal), -1 al contrario.
 */
export interface Pose {
  hip: Vec;
  torso: number;
  nearFoot: Vec;
  nearHand: Vec;
  farFoot?: Vec;
  farHand?: Vec;
  nearKnee?: Bend;
  farKnee?: Bend;
  nearElbow?: Bend;
  farElbow?: Bend;
  nearToe?: Vec;
  farToe?: Vec;
  bells?: readonly PoseBell[];
  bench?: { x: number; width: number; height: number };
  /**
   * "legacy" (por defecto, el de las poses dibujadas): `bend` 1 dobla hacia +x o hacia
   * abajo. "rotational": el lado se mide siempre girando la dirección del miembro 90°,
   * así no salta al pasar por la horizontal; lo usan las poses intermedias de una animación.
   */
  bendMode?: "legacy" | "rotational";
}

export const FLOOR_Y = 124;

export interface Limb {
  knee?: Vec;
  ankle?: Vec;
  toe?: Vec;
  elbow?: Vec;
  wrist?: Vec;
}

export interface Skeleton {
  hip: Vec;
  shoulder: Vec;
  head: Vec;
  nearKnee: Vec;
  nearAnkle: Vec;
  nearToe: Vec;
  nearElbow: Vec;
  nearWrist: Vec;
  far?: Limb;
  bells: { center: Vec; hand: Vec }[];
}

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];

/** Resuelve dos huesos (a, b) desde `root` hacia `target`; devuelve la articulación y el extremo. */
export function solveTwoBone(
  root: Vec,
  target: Vec,
  a: number,
  b: number,
  bend: Bend,
  mode: "legacy" | "rotational" = "legacy"
): { joint: Vec; end: Vec } {
  const delta = sub(target, root);
  const d = Math.hypot(delta[0], delta[1]);
  const dir: Vec = d < 1e-9 ? [0, 1] : [delta[0] / d, delta[1] / d];
  const reach = Math.min(Math.max(d, Math.abs(a - b) + 1e-3), a + b - 1e-3);
  const along = (a * a - b * b + reach * reach) / (2 * reach);
  const h = Math.sqrt(Math.max(a * a - along * along, 0));

  const p1: Vec = [-dir[1], dir[0]];
  const p2: Vec = [dir[1], -dir[0]];
  const tie = Math.abs(p1[0] - p2[0]) < 1e-6;
  const forwardFirst = tie ? p1[1] > p2[1] : p1[0] > p2[0];
  // Dirección del lado "+1"; el signo y la magnitud de `bend` la escalan.
  const plus = mode === "rotational" ? p1 : forwardFirst ? p1 : p2;
  const side = Math.min(Math.max(bend, -1), 1);

  const joint: Vec = [
    root[0] + dir[0] * along + plus[0] * h * side,
    root[1] + dir[1] * along + plus[1] * h * side,
  ];
  const end: Vec = [root[0] + dir[0] * reach, root[1] + dir[1] * reach];
  return { joint, end };
}

function arm(shoulder: Vec, hand: Vec, bend: Bend, mode: "legacy" | "rotational") {
  return solveTwoBone(shoulder, hand, LIMB.upperArm, LIMB.forearm, bend, mode);
}
function leg(hip: Vec, foot: Vec, bend: Bend, mode: "legacy" | "rotational") {
  return solveTwoBone(hip, foot, LIMB.thigh, LIMB.shin, bend, mode);
}

/** Posición del hombro de una pose (depende de la cadera y el ángulo del torso). */
export function shoulderOf(pose: Pose): Vec {
  const rad = (pose.torso * Math.PI) / 180;
  return [
    pose.hip[0] + Math.sin(rad) * LIMB.torso,
    pose.hip[1] + Math.cos(rad) * LIMB.torso,
  ];
}

/**
 * Convierte un `bend` "legacy" de un miembro que va de `root` a `target` a la
 * convención rotacional, de modo que dibuja exactamente lo mismo.
 */
export function toRotationalBend(root: Vec, target: Vec, bend: Bend): number {
  const delta = sub(target, root);
  const d = Math.hypot(delta[0], delta[1]);
  const dir: Vec = d < 1e-9 ? [0, 1] : [delta[0] / d, delta[1] / d];
  const p1: Vec = [-dir[1], dir[0]];
  const p2: Vec = [dir[1], -dir[0]];
  const tie = Math.abs(p1[0] - p2[0]) < 1e-6;
  const forwardFirst = tie ? p1[1] > p2[1] : p1[0] > p2[0];
  return forwardFirst ? bend : -bend;
}
export const defaultToe = (ankle: Vec): Vec => [ankle[0] + 10, ankle[1] + 5];

export function computeSkeleton(pose: Pose): Skeleton {
  const rad = (pose.torso * Math.PI) / 180;
  const dir: Vec = [Math.sin(rad), Math.cos(rad)];
  const shoulder: Vec = [
    pose.hip[0] + dir[0] * LIMB.torso,
    pose.hip[1] + dir[1] * LIMB.torso,
  ];
  const head: Vec = [shoulder[0] + dir[0] * 10, shoulder[1] + dir[1] * 10];

  const mode = pose.bendMode ?? "legacy";
  const nearLeg = leg(pose.hip, pose.nearFoot, pose.nearKnee ?? 1, mode);
  const nearArm = arm(shoulder, pose.nearHand, pose.nearElbow ?? 1, mode);

  const far: Limb = {};
  if (pose.farFoot) {
    const l = leg(pose.hip, pose.farFoot, pose.farKnee ?? 1, mode);
    far.knee = l.joint;
    far.ankle = l.end;
    far.toe = pose.farToe ?? defaultToe(l.end);
  }
  if (pose.farHand) {
    const a = arm(shoulder, pose.farHand, pose.farElbow ?? 1, mode);
    far.elbow = a.joint;
    far.wrist = a.end;
  }

  const wrists = { near: nearArm.end, far: far.wrist };
  const bells = (pose.bells ?? []).flatMap((bell) => {
    const hand = wrists[bell.hand];
    return hand
      ? [{ hand, center: [hand[0] + bell.offset[0], hand[1] + bell.offset[1]] as Vec }]
      : [];
  });

  return {
    hip: pose.hip,
    shoulder,
    head,
    nearKnee: nearLeg.joint,
    nearAnkle: nearLeg.end,
    nearToe: pose.nearToe ?? defaultToe(nearLeg.end),
    nearElbow: nearArm.joint,
    nearWrist: nearArm.end,
    far: Object.keys(far).length > 0 ? far : undefined,
    bells,
  };
}
