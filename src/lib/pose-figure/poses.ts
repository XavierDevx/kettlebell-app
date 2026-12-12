import type { Pose } from "./geometry";

/**
 * Dibujos esquemáticos (poses clave, del inicio al final) de los ejercicios sin fotografía.
 * Coordenadas absolutas: lienzo 200 de ancho, suelo en y=124, figura mirando a +x.
 * Ver la guía de ángulos y `bend` en `geometry.ts`.
 */
/** Dos o más poses clave, de la posición inicial a la final. */
type Frames = readonly Pose[];

const STAND = { hip: [100, 71], torso: 180, nearFoot: [100, 119] } as const;
const HINGE_START = {
  hip: [92, 82],
  torso: 115,
  nearFoot: [100, 119],
  nearHand: [106, 95],
} as const;
const OVERHEAD = { ...STAND, nearHand: [101, 5] } as const;
const WALK_A = { hip: [100, 73], torso: 180, nearFoot: [113, 119], farFoot: [87, 119] } as const;
const SUPINE = {
  hip: [112, 118],
  torso: -90,
  nearFoot: [132, 120],
  nearToe: [138, 121],
} as const;
const PLANK = {
  hip: [97.1, 101.6],
  torso: 110,
  nearFoot: [52, 118],
  nearToe: [58, 124],
} as const;
const WALK_B = { hip: [100, 73], torso: 180, nearFoot: [87, 119], farFoot: [113, 119] } as const;

export const POSE_DRAWINGS: Readonly<Record<string, Frames>> = {
  "kb-sumo-deadlift": [
    {
      hip: [92, 88],
      torso: 125,
      nearFoot: [100, 119],
      nearHand: [119, 99],
      bells: [{ hand: "near", offset: [0, 9] }],
    },
    { ...STAND, nearHand: [105, 69], bells: [{ hand: "near", offset: [1, 10] }] },
  ],
  "kb-bulgarian-split-squat": [
    {
      hip: [102, 75],
      torso: 175,
      nearFoot: [118, 119],
      farFoot: [72, 94],
      farToe: [62, 96],
      nearHand: [108, 72],
      bells: [{ hand: "near", offset: [1, 10] }],
      bench: { x: 56, width: 28, height: 28 },
    },
    {
      hip: [100, 94],
      torso: 170,
      nearFoot: [118, 119],
      farFoot: [72, 94],
      farToe: [62, 96],
      nearHand: [110, 91],
      bells: [{ hand: "near", offset: [1, 10] }],
      bench: { x: 56, width: 28, height: 28 },
    },
  ],
  // Vista frontal: pies a ambos lados, el peso pasa de un lado al otro.
  "kb-cossack-squat": [
    {
      hip: [96, 80],
      torso: 180,
      nearFoot: [70, 119],
      farFoot: [122, 119],
      nearKnee: -1,
      farKnee: 1,
      nearToe: [64, 124],
      farToe: [128, 124],
      nearHand: [98, 54],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [0, 7] }],
    },
    {
      hip: [78, 100],
      torso: 180,
      nearFoot: [70, 119],
      farFoot: [122, 119],
      nearKnee: -1,
      farKnee: 1,
      nearToe: [64, 124],
      farToe: [128, 124],
      nearHand: [80, 76],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [0, 7] }],
    },
  ],
  "kb-reverse-lunge": [
    {
      ...STAND,
      nearHand: [107, 44],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [4, -4] }],
    },
    {
      hip: [98, 92],
      torso: 178,
      nearFoot: [118, 119],
      farFoot: [74, 112],
      farToe: [82, 124],
      nearHand: [107, 64],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [4, -4] }],
    },
  ],
  "kb-calf-raise": [
    {
      ...STAND,
      farFoot: [84, 104],
      nearHand: [105, 69],
      bells: [{ hand: "near", offset: [1, 10] }],
    },
    {
      hip: [100, 67],
      torso: 180,
      nearFoot: [101, 114],
      nearToe: [108, 124],
      farFoot: [84, 100],
      nearHand: [105, 65],
      bells: [{ hand: "near", offset: [1, 10] }],
    },
  ],
  "kb-strict-press": [
    { ...STAND, nearHand: [107, 43], nearElbow: -1, bells: [{ hand: "near", offset: [4, -5] }] },
    { ...OVERHEAD, bells: [{ hand: "near", offset: [2, -8] }] },
  ],
  "kb-z-press": [
    {
      hip: [88, 116],
      torso: 180,
      nearFoot: [136, 116],
      nearToe: [142, 108],
      nearHand: [95, 86],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [4, -5] }],
    },
    {
      hip: [88, 116],
      torso: 180,
      nearFoot: [136, 116],
      nearToe: [142, 108],
      nearHand: [89, 51],
      bells: [{ hand: "near", offset: [2, -8] }],
    },
  ],
  "kb-crush-pushup": [
    {
      hip: [94.8, 96.2],
      torso: 117,
      nearFoot: [52, 118],
      nearToe: [58, 124],
      nearHand: [127, 108],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [0, 8] }],
    },
    {
      hip: [98.6, 106.4],
      torso: 104,
      nearFoot: [52, 118],
      nearToe: [58, 124],
      nearHand: [130, 108],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [0, 8] }],
    },
  ],
  "kb-gorilla-row": [
    {
      hip: [86, 84],
      torso: 95,
      nearFoot: [100, 119],
      nearHand: [112, 92],
      nearElbow: -1,
      farHand: [124, 108],
      bells: [
        { hand: "near", offset: [0, 8] },
        { hand: "far", offset: [0, 8] },
      ],
    },
    {
      hip: [86, 84],
      torso: 95,
      nearFoot: [100, 119],
      nearHand: [124, 108],
      farHand: [112, 92],
      farElbow: -1,
      bells: [
        { hand: "near", offset: [0, 8] },
        { hand: "far", offset: [0, 8] },
      ],
    },
  ],
  "kb-high-pull": [
    { ...HINGE_START, bells: [{ hand: "near", offset: [-4, 8] }] },
    { ...STAND, nearHand: [111, 52], nearElbow: 1, bells: [{ hand: "near", offset: [4, 7] }] },
  ],
  "kb-crush-curl": [
    { ...STAND, nearHand: [105, 69], bells: [{ hand: "near", offset: [0, 9] }] },
    { ...STAND, nearHand: [112, 43], nearElbow: -1, bells: [{ hand: "near", offset: [3, -6] }] },
  ],
  "kb-bottoms-up-curl": [
    { ...STAND, nearHand: [105, 69], bells: [{ hand: "near", offset: [0, -9] }] },
    { ...STAND, nearHand: [112, 43], nearElbow: -1, bells: [{ hand: "near", offset: [2, -9] }] },
  ],
  "kb-bottoms-up-carry": [
    { ...WALK_A, nearHand: [112, 48], nearElbow: -1, bells: [{ hand: "near", offset: [0, -9] }] },
    { ...WALK_B, nearHand: [112, 48], nearElbow: -1, bells: [{ hand: "near", offset: [0, -9] }] },
  ],
  "kb-farmers-walk": [
    {
      ...WALK_A,
      nearHand: [104, 70],
      farHand: [96, 70],
      bells: [
        { hand: "near", offset: [0, 10] },
        { hand: "far", offset: [0, 10] },
      ],
    },
    {
      ...WALK_B,
      nearHand: [104, 70],
      farHand: [96, 70],
      bells: [
        { hand: "near", offset: [0, 10] },
        { hand: "far", offset: [0, 10] },
      ],
    },
  ],
  "kb-suitcase-carry": [
    { ...WALK_A, nearHand: [104, 70], farHand: [97, 68], bells: [{ hand: "near", offset: [0, 10] }] },
    { ...WALK_B, nearHand: [104, 70], farHand: [97, 68], bells: [{ hand: "near", offset: [0, 10] }] },
  ],
  "kb-plank-pull-through": [
    {
      hip: [97.1, 101.6],
      torso: 110,
      nearFoot: [52, 118],
      nearToe: [58, 124],
      nearHand: [131, 120],
      farHand: [146, 118],
      bells: [{ hand: "far", offset: [6, 0] }],
    },
    {
      hip: [97.1, 101.6],
      torso: 110,
      nearFoot: [52, 118],
      nearToe: [58, 124],
      nearHand: [131, 120],
      farHand: [114, 119],
      bells: [{ hand: "far", offset: [-6, 0] }],
    },
  ],
  // Tumbado boca arriba: cabeza a la izquierda, piernas a la derecha.
  "kb-deadbug-pullover": [
    {
      hip: [112, 118],
      torso: -90,
      nearFoot: [136, 94],
      nearToe: [143, 96],
      nearKnee: -1,
      nearHand: [78, 86],
      bells: [{ hand: "near", offset: [0, -8] }],
    },
    {
      hip: [112, 118],
      torso: -90,
      nearFoot: [158, 115],
      nearToe: [164, 112],
      farFoot: [136, 94],
      farToe: [143, 96],
      farKnee: -1,
      nearHand: [46, 116],
      bells: [{ hand: "near", offset: [-7, 0] }],
    },
  ],
  "kb-halo": [
    { ...STAND, nearHand: [108, 33], nearElbow: 1, bells: [{ hand: "near", offset: [4, 2] }] },
    { ...STAND, nearHand: [91, 24], nearElbow: -1, bells: [{ hand: "near", offset: [-4, -1] }] },
  ],
  "kb-overhead-triceps": [
    { ...STAND, nearHand: [92, 30], nearElbow: 1, bells: [{ hand: "near", offset: [-3, 5] }] },
    { ...OVERHEAD, bells: [{ hand: "near", offset: [1, -8] }] },
  ],
  "kb-double-front-squat": [
    {
      ...STAND,
      nearHand: [107, 44],
      farHand: [105, 45],
      nearElbow: -1,
      farElbow: -1,
      bells: [
        { hand: "near", offset: [4, -4] },
        { hand: "far", offset: [3, -5] },
      ],
    },
    {
      hip: [84, 96],
      torso: 160,
      nearFoot: [100, 119],
      nearHand: [105, 60],
      farHand: [104, 61],
      nearElbow: -1,
      farElbow: -1,
      bells: [
        { hand: "near", offset: [4, -4] },
        { hand: "far", offset: [3, -5] },
      ],
    },
  ],
  "kb-floor-press": [
    { ...SUPINE, nearHand: [82, 100], nearElbow: -1, bells: [{ hand: "near", offset: [0, -7] }] },
    { ...SUPINE, nearHand: [78, 86], bells: [{ hand: "near", offset: [0, -8] }] },
  ],
  "kb-double-floor-press": [
    {
      ...SUPINE,
      nearHand: [78, 86],
      farHand: [82, 100],
      farElbow: -1,
      bells: [
        { hand: "near", offset: [0, -8] },
        { hand: "far", offset: [0, -7] },
      ],
    },
    {
      ...SUPINE,
      nearHand: [82, 100],
      nearElbow: -1,
      farHand: [78, 86],
      bells: [
        { hand: "near", offset: [0, -7] },
        { hand: "far", offset: [0, -8] },
      ],
    },
  ],
  "kb-single-arm-row": [
    {
      hip: [86, 78],
      torso: 100,
      nearFoot: [100, 119],
      nearHand: [123, 103],
      farHand: [100, 90],
      bells: [{ hand: "near", offset: [0, 9] }],
    },
    {
      hip: [86, 78],
      torso: 100,
      nearFoot: [100, 119],
      nearHand: [112, 84],
      nearElbow: -1,
      farHand: [100, 90],
      bells: [{ hand: "near", offset: [0, 8] }],
    },
  ],
  "kb-renegade-row": [
    {
      ...PLANK,
      nearHand: [131, 112],
      farHand: [120, 100],
      farElbow: -1,
      bells: [
        { hand: "near", offset: [0, 8] },
        { hand: "far", offset: [0, 8] },
      ],
    },
    {
      ...PLANK,
      nearHand: [120, 100],
      nearElbow: -1,
      farHand: [131, 112],
      bells: [
        { hand: "near", offset: [0, 8] },
        { hand: "far", offset: [0, 8] },
      ],
    },
  ],
  // Vista frontal: la cadera se desplaza a un lado y el tronco se inclina al otro.
  // Turkish get-up en 6 fases: tumbado → codo → mano → puente → media rodilla → de pie.
  "kb-turkish-getup": [
    {
      ...SUPINE,
      farFoot: [158, 118],
      farToe: [164, 112],
      nearHand: [78, 86],
      bells: [{ hand: "near", offset: [0, -8] }],
    },
    {
      hip: [112, 118],
      torso: -135,
      nearFoot: [132, 120],
      nearToe: [138, 121],
      farFoot: [158, 118],
      farToe: [164, 112],
      nearHand: [90, 62],
      farHand: [80, 121],
      bells: [{ hand: "near", offset: [0, -8] }],
    },
    {
      hip: [112, 118],
      torso: -160,
      nearFoot: [132, 120],
      nearToe: [138, 121],
      farFoot: [158, 118],
      farToe: [164, 112],
      nearHand: [101, 54],
      farHand: [92, 118],
      bells: [{ hand: "near", offset: [0, -8] }],
    },
    {
      hip: [108, 100],
      torso: -110,
      nearFoot: [132, 120],
      nearToe: [138, 121],
      farFoot: [152, 116],
      farToe: [158, 112],
      nearHand: [78, 56],
      farHand: [84, 118],
      bells: [{ hand: "near", offset: [0, -8] }],
    },
    {
      hip: [104, 92],
      torso: -175,
      nearFoot: [128, 119],
      farFoot: [78, 118],
      farToe: [70, 121],
      nearHand: [101, 25],
      farHand: [112, 86],
      bells: [{ hand: "near", offset: [0, -8] }],
    },
    { ...OVERHEAD, bells: [{ hand: "near", offset: [2, -8] }] },
  ],
  "kb-clean-and-press": [
    { ...HINGE_START, bells: [{ hand: "near", offset: [-5, 8] }] },
    { ...STAND, nearHand: [112, 60], nearElbow: 1, bells: [{ hand: "near", offset: [3, 5] }] },
    { ...STAND, nearHand: [107, 43], nearElbow: -1, bells: [{ hand: "near", offset: [4, -4] }] },
    { ...OVERHEAD, bells: [{ hand: "near", offset: [2, -8] }] },
  ],
  "kb-snatch": [
    { ...HINGE_START, bells: [{ hand: "near", offset: [-5, 8] }] },
    { ...STAND, nearHand: [112, 56], nearElbow: 1, bells: [{ hand: "near", offset: [3, 6] }] },
    { ...OVERHEAD, bells: [{ hand: "near", offset: [2, -8] }] },
  ],
  "kb-clean": [
    { ...HINGE_START, bells: [{ hand: "near", offset: [-5, 8] }] },
    { ...STAND, nearHand: [112, 60], nearElbow: 1, bells: [{ hand: "near", offset: [3, 5] }] },
    { ...STAND, nearHand: [107, 43], nearElbow: -1, bells: [{ hand: "near", offset: [4, -4] }] },
  ],
  "kb-thruster": [
    {
      hip: [84, 96],
      torso: 160,
      nearFoot: [100, 119],
      nearHand: [105, 60],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [4, -4] }],
    },
    { ...STAND, nearHand: [107, 43], nearElbow: -1, bells: [{ hand: "near", offset: [4, -4] }] },
    { ...OVERHEAD, bells: [{ hand: "near", offset: [2, -8] }] },
  ],
  "kb-push-press": [
    { ...STAND, nearHand: [107, 43], nearElbow: -1, bells: [{ hand: "near", offset: [4, -5] }] },
    {
      hip: [100, 76],
      torso: 180,
      nearFoot: [100, 119],
      nearHand: [107, 48],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [4, -5] }],
    },
    { ...OVERHEAD, bells: [{ hand: "near", offset: [2, -8] }] },
  ],
  // Swing: cadera atrás → impulso de cadera (la pesa sube) → flotación arriba.
  "kb-two-hand-swing": [
    { ...HINGE_START, bells: [{ hand: "near", offset: [-5, 8] }] },
    {
      hip: [97, 75],
      torso: 150,
      nearFoot: [100, 119],
      nearHand: [118, 70],
      bells: [{ hand: "near", offset: [6, 5] }],
    },
    { ...STAND, nearHand: [131, 40], bells: [{ hand: "near", offset: [9, 2] }] },
  ],
  "kb-one-arm-swing": [
    { ...HINGE_START, farHand: [97, 86], bells: [{ hand: "near", offset: [-5, 8] }] },
    {
      hip: [97, 75],
      torso: 150,
      nearFoot: [100, 119],
      nearHand: [118, 70],
      farHand: [93, 68],
      bells: [{ hand: "near", offset: [6, 5] }],
    },
    {
      ...STAND,
      nearHand: [131, 40],
      farHand: [88, 50],
      bells: [{ hand: "near", offset: [9, 2] }],
    },
  ],
  "kb-rdl": [
    { ...STAND, nearHand: [105, 69], bells: [{ hand: "near", offset: [1, 10] }] },
    {
      hip: [90, 75],
      torso: 140,
      nearFoot: [100, 119],
      nearHand: [113, 81],
      bells: [{ hand: "near", offset: [0, 9] }],
    },
    {
      hip: [86, 78],
      torso: 100,
      nearFoot: [100, 119],
      nearHand: [123, 103],
      bells: [{ hand: "near", offset: [0, 9] }],
    },
  ],
  "kb-single-leg-rdl": [
    { ...STAND, nearHand: [105, 69], bells: [{ hand: "near", offset: [1, 10] }] },
    {
      hip: [95, 73],
      torso: 135,
      nearFoot: [100, 119],
      farFoot: [72, 105],
      farToe: [66, 109],
      nearHand: [117, 80],
      bells: [{ hand: "near", offset: [1, 10] }],
    },
    {
      hip: [90, 76],
      torso: 95,
      nearFoot: [100, 119],
      farFoot: [42, 80],
      farToe: [36, 86],
      nearHand: [126, 104],
      bells: [{ hand: "near", offset: [0, 9] }],
    },
  ],
  "kb-goblet-squat": [
    { ...STAND, nearHand: [104, 52], nearElbow: -1, bells: [{ hand: "near", offset: [0, 6] }] },
    {
      hip: [92, 84],
      torso: 170,
      nearFoot: [100, 119],
      nearHand: [105, 61],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [0, 6] }],
    },
    {
      hip: [84, 96],
      torso: 160,
      nearFoot: [100, 119],
      nearHand: [106, 70],
      nearElbow: -1,
      bells: [{ hand: "near", offset: [0, 6] }],
    },
  ],
  // Vista frontal: la cadera se desplaza a un lado y el tronco se inclina al otro.
  "kb-windmill": [
    {
      hip: [100, 76],
      torso: 180,
      nearFoot: [88, 119],
      farFoot: [112, 119],
      nearHand: [101, 10],
      farHand: [92, 72],
      bells: [{ hand: "near", offset: [2, -8] }],
    },
    {
      hip: [93, 78],
      torso: 160,
      nearFoot: [88, 119],
      farFoot: [112, 119],
      nearHand: [106, 15],
      farHand: [98, 77],
      bells: [{ hand: "near", offset: [1, -8] }],
    },
    {
      hip: [86, 80],
      torso: 135,
      nearFoot: [88, 119],
      farFoot: [112, 119],
      nearHand: [111, 24],
      farHand: [102, 88],
      bells: [{ hand: "near", offset: [0, -8] }],
    },
  ],
};

/**
 * Duración relativa de cada tramo entre poses clave (uno por tramo; mayor =
 * más lento). Solo en movimientos cuyas fases no duran lo mismo en la realidad.
 */
export const PHASE_WEIGHTS: Readonly<Record<string, readonly number[]>> = {
  // Subir del suelo es lo más lento; el último paso, ponerse de pie, es más ágil.
  "kb-turkish-getup": [1, 1.5, 1.5, 1.2, 1],
  // Cargada rápida y press controlado.
  "kb-clean-and-press": [0.8, 0.8, 1.6],
  // Swing: el impulso de cadera es explosivo, la flotación es lenta.
  "kb-two-hand-swing": [0.7, 1.3],
  "kb-one-arm-swing": [0.7, 1.3],
  // Sentadilla: bajar con control.
  "kb-goblet-squat": [1.2, 1.2],
};
