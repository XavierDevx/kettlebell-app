import { distributeMusclesAcrossDays } from "./free-routine";
import { KETTLEBELL_EXERCISES } from "./kettlebell-exercises";
import { MUSCLE_DEFINITIONS } from "./muscle-relations";
import {
  pickExercises,
  prescribeExercise,
  type DayTemplate,
} from "./routine-helpers";
import { ROUTINE_CATALOG, isFormatType } from "./routine-catalog";
import { buildFormatBlocks, buildFormatTemplates } from "./routine-formats";
import { routineConfigSchema } from "./schemas";
import type {
  DayWorkout,
  MuscleId,
  RoutineConfig,
  WeeklyRoutine,
  WorkoutBlock,
} from "./types";

const PUSH_MUSCLES: readonly MuscleId[] = ["chest", "shoulders", "triceps", "core"];
const PULL_MUSCLES: readonly MuscleId[] = [
  "upper_back",
  "biceps",
  "forearms",
  "lower_back",
];
const LEGS_MUSCLES: readonly MuscleId[] = [
  "quads",
  "glutes",
  "hamstrings",
  "calves",
];
const UPPER_MUSCLES: readonly MuscleId[] = [
  "chest",
  "upper_back",
  "shoulders",
  "biceps",
  "triceps",
  "forearms",
];
const LOWER_MUSCLES: readonly MuscleId[] = [
  "quads",
  "glutes",
  "hamstrings",
  "calves",
  "core",
  "lower_back",
];
const ALL_MUSCLES: readonly MuscleId[] = [
  "glutes",
  "hamstrings",
  "quads",
  "chest",
  "upper_back",
  "shoulders",
  "core",
  "forearms",
];

function buildDayTemplates(
  config: RoutineConfig
): { templates: DayTemplate[]; adaptationNote?: string } {
  const { routineType, frequency, daysCount } = config;

  if (routineType === "weider") {
    const weiderPresets: Record<number, DayTemplate[]> = {
      1: [
        {
          focusTitle: "Weider Consolidado: Cuerpo Completo",
          targetMuscles: ALL_MUSCLES,
          intensityBias: "hypertrophy",
        },
      ],
      2: [
        {
          focusTitle: "Pecho, Hombros, Tríceps y Core",
          targetMuscles: ["chest", "shoulders", "triceps", "core"],
          intensityBias: "hypertrophy",
        },
        {
          focusTitle: "Espalda, Piernas, Glúteos y Agarre",
          targetMuscles: ["upper_back", "quads", "glutes", "hamstrings", "biceps", "forearms"],
          intensityBias: "strength",
        },
      ],
      3: [
        {
          focusTitle: "Pecho, Hombros y Tríceps",
          targetMuscles: ["chest", "shoulders", "triceps"],
          intensityBias: "hypertrophy",
        },
        {
          focusTitle: "Espalda, Bíceps y Antebrazos",
          targetMuscles: ["upper_back", "biceps", "forearms", "lower_back"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Piernas, Glúteos y Core",
          targetMuscles: ["quads", "glutes", "hamstrings", "calves", "core"],
          intensityBias: "hypertrophy",
        },
      ],
      4: [
        {
          focusTitle: "Pectorales y Tríceps",
          targetMuscles: ["chest", "triceps", "core"],
          intensityBias: "hypertrophy",
        },
        {
          focusTitle: "Espalda Alta, Lumbar y Bíceps",
          targetMuscles: ["upper_back", "lower_back", "biceps", "forearms"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Cuádriceps, Glúteos, Isquios y Pantorrillas",
          targetMuscles: ["quads", "glutes", "hamstrings", "calves"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Hombros, Agarre y Core",
          targetMuscles: ["shoulders", "forearms", "core", "triceps"],
          intensityBias: "conditioning",
        },
      ],
      5: [
        {
          focusTitle: "Pectorales y Core",
          targetMuscles: ["chest", "core", "triceps"],
          intensityBias: "hypertrophy",
        },
        {
          focusTitle: "Espalda Alta y Agarre",
          targetMuscles: ["upper_back", "forearms", "lower_back"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Cuádriceps y Pantorrillas",
          targetMuscles: ["quads", "calves", "glutes"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Hombros y Brazos (Bíceps/Tríceps)",
          targetMuscles: ["shoulders", "biceps", "triceps", "forearms"],
          intensityBias: "hypertrophy",
        },
        {
          focusTitle: "Cadena Posterior (Glúteos e Isquios)",
          targetMuscles: ["glutes", "hamstrings", "lower_back", "core"],
          intensityBias: "conditioning",
        },
      ],
      6: [
        {
          focusTitle: "Pectorales y Core",
          targetMuscles: ["chest", "core"],
          intensityBias: "hypertrophy",
        },
        {
          focusTitle: "Espalda y Zona Lumbar",
          targetMuscles: ["upper_back", "lower_back", "forearms"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Cuádriceps y Pantorrillas",
          targetMuscles: ["quads", "calves", "core"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Hombros y Estabilidad",
          targetMuscles: ["shoulders", "core", "upper_back"],
          intensityBias: "hypertrophy",
        },
        {
          focusTitle: "Cadena Posterior (Glúteos e Isquios)",
          targetMuscles: ["glutes", "hamstrings", "lower_back"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Brazos, Agarre y Acondicionamiento",
          targetMuscles: ["biceps", "triceps", "forearms", "core"],
          intensityBias: "conditioning",
        },
      ],
      7: [
        {
          focusTitle: "Pectorales y Core",
          targetMuscles: ["chest", "core"],
          intensityBias: "hypertrophy",
        },
        {
          focusTitle: "Espalda y Zona Lumbar",
          targetMuscles: ["upper_back", "lower_back", "forearms"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Cuádriceps y Pantorrillas",
          targetMuscles: ["quads", "calves"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Hombros y Estabilidad",
          targetMuscles: ["shoulders", "core"],
          intensityBias: "hypertrophy",
        },
        {
          focusTitle: "Cadena Posterior (Glúteos e Isquios)",
          targetMuscles: ["glutes", "hamstrings", "lower_back"],
          intensityBias: "strength",
        },
        {
          focusTitle: "Brazos y Agarre",
          targetMuscles: ["biceps", "triceps", "forearms"],
          intensityBias: "hypertrophy",
        },
        {
          focusTitle: "Técnica Balística, Acarreo y Movilidad",
          targetMuscles: ["core", "shoulders", "glutes", "forearms"],
          intensityBias: "recovery",
        },
      ],
    };

    const templates = weiderPresets[daysCount] ?? weiderPresets[5]!;
    const adaptationNote =
      daysCount <= 2
        ? "División Weider consolidada para cubrir todos los grupos musculares en menos días semanales."
        : daysCount === 7
          ? "Incluye un séptimo día de técnica, movilidad y acarreos de baja fatiga para sostener la semana."
          : undefined;

    return { templates, adaptationNote };
  }

  if (routineType === "ppl") {
    const baseCycle: DayTemplate[] = [
      {
        focusTitle: "Push — Empuje (Pecho, Hombros, Tríceps)",
        targetMuscles: PUSH_MUSCLES,
        intensityBias: "strength",
      },
      {
        focusTitle: "Pull — Tracción (Espalda, Bíceps, Agarre)",
        targetMuscles: PULL_MUSCLES,
        intensityBias: "strength",
      },
      {
        focusTitle: "Legs — Pierna (Cuádriceps, Glúteos, Isquios)",
        targetMuscles: LEGS_MUSCLES,
        intensityBias: "strength",
      },
      {
        focusTitle: "Push B — Empuje Dinámico y Core",
        targetMuscles: PUSH_MUSCLES,
        intensityBias: "hypertrophy",
      },
      {
        focusTitle: "Pull B — Tracción y Densidad de Agarre",
        targetMuscles: PULL_MUSCLES,
        intensityBias: "hypertrophy",
      },
      {
        focusTitle: "Legs B — Cadena Posterior y Potencia",
        targetMuscles: LEGS_MUSCLES,
        intensityBias: "conditioning",
      },
    ];

    const templates: DayTemplate[] = [];
    for (let d = 0; d < daysCount; d += 1) {
      if (d === 6) {
        templates.push({
          focusTitle: "Día 7 — Movilidad, Acarreos y Core",
          targetMuscles: ["core", "forearms", "shoulders", "glutes"],
          intensityBias: "recovery",
        });
      } else {
        const index = frequency === 1 ? d % 3 : d % 6;
        const source = baseCycle[index]!;
        templates.push({
          ...source,
          focusTitle:
            frequency === 1 && d >= 3
              ? `${source.focusTitle} (Rotación)`
              : source.focusTitle,
        });
      }
    }

    let adaptationNote: string | undefined;
    if (frequency === 1 && daysCount !== 3) {
      adaptationNote =
        daysCount < 3
          ? `Con ${daysCount} día(s), la rotación Push/Pull/Legs F1 continúa de una semana a la siguiente para cubrir los 3 patrones.`
          : `PPL Frecuencia 1 usa un ciclo base de 3 días; los días adicionales (${daysCount}) continúan la rotación de forma progresiva.`;
    } else if (frequency === 2 && daysCount < 6) {
      adaptationNote = `PPL Frecuencia 2 completa sus 6 sesiones en 6 días; con ${daysCount} días se mantiene una rotación continua entre semanas.`;
    } else if (daysCount === 7) {
      adaptationNote =
        "El día 7 se dedica a acarreos, core y recuperación activa para evitar sobreentrenamiento.";
    }

    return { templates, adaptationNote };
  }

  if (routineType === "upper_lower") {
    const baseCycle: DayTemplate[] = [
      {
        focusTitle: "Upper A — Fuerza de Tren Superior",
        targetMuscles: UPPER_MUSCLES,
        intensityBias: "strength",
      },
      {
        focusTitle: "Lower A — Sentadilla, Bisagra y Core",
        targetMuscles: LOWER_MUSCLES,
        intensityBias: "strength",
      },
      {
        focusTitle: "Upper B — Hipertrofia y Densidad Superior",
        targetMuscles: UPPER_MUSCLES,
        intensityBias: "hypertrophy",
      },
      {
        focusTitle: "Lower B — Potencia Posterior y Unilateral",
        targetMuscles: LOWER_MUSCLES,
        intensityBias: "conditioning",
      },
    ];

    const templates: DayTemplate[] = [];
    for (let d = 0; d < daysCount; d += 1) {
      if (daysCount === 1) {
        templates.push({
          focusTitle: "Upper + Lower Consolidado (1 Día)",
          targetMuscles: ALL_MUSCLES,
          intensityBias: "strength",
        });
      } else if (d === 6) {
        templates.push({
          focusTitle: "Día 7 — Acarreos, Movilidad y Core",
          targetMuscles: ["core", "forearms", "shoulders", "glutes"],
          intensityBias: "recovery",
        });
      } else {
        const index = frequency === 1 ? d % 2 : d % 4;
        const source = baseCycle[index]!;
        templates.push({
          ...source,
          focusTitle:
            frequency === 1 && d >= 2
              ? `${source.focusTitle} (Continuación)`
              : source.focusTitle,
        });
      }
    }

    let adaptationNote: string | undefined;
    if (frequency === 1 && daysCount !== 2) {
      adaptationNote =
        daysCount === 1
          ? "Con 1 día por semana se consolidan tren superior e inferior en una sesión mixta."
          : `Upper/Lower Frecuencia 1 tiene base de 2 días; con ${daysCount} días alterna sesiones de forma continua.`;
    } else if (frequency === 2 && daysCount !== 4) {
      adaptationNote = `Upper/Lower Frecuencia 2 tiene ciclo ideal de 4 días; adaptado a ${daysCount} días manteniendo alternancia tren superior/inferior.`;
    }

    return { templates, adaptationNote };
  }

  if (routineType === "arnold") {
    const arnoldCycle: DayTemplate[] = [
      {
        focusTitle: "Arnold A — Pecho y Espalda",
        targetMuscles: ["chest", "upper_back", "core"],
        intensityBias: "strength",
      },
      {
        focusTitle: "Arnold B — Hombros y Brazos",
        targetMuscles: ["shoulders", "biceps", "triceps", "forearms"],
        intensityBias: "hypertrophy",
      },
      {
        focusTitle: "Arnold C — Piernas y Glúteos",
        targetMuscles: ["quads", "glutes", "hamstrings", "calves", "lower_back"],
        intensityBias: "strength",
      },
    ];
    return {
      templates: Array.from(
        { length: daysCount },
        (_, d) => arnoldCycle[d % arnoldCycle.length]!
      ),
      adaptationNote:
        daysCount < 3
          ? "Arnold completo necesita 3 días (A, B, C). Con menos días se recorta el ciclo: prioriza los grupos que más quieras desarrollar."
          : undefined,
    };
  }

  if (routineType === "push_pull") {
    const pushDay: DayTemplate = {
      focusTitle: "Push — Empuje (Pecho, Hombros, Tríceps)",
      targetMuscles: PUSH_MUSCLES,
      intensityBias: "strength",
    };
    const pullDay: DayTemplate = {
      focusTitle: "Pull — Tracción (Espalda, Bíceps, Agarre)",
      targetMuscles: PULL_MUSCLES,
      intensityBias: "strength",
    };
    const legsDay: DayTemplate = {
      focusTitle: "Legs — Piernas, Glúteos y Core",
      targetMuscles: [...LEGS_MUSCLES, "core"],
      intensityBias: "hypertrophy",
    };
    const withLegs = daysCount >= 5;
    const cycle = withLegs ? [pushDay, pullDay, legsDay] : [pushDay, pullDay];
    return {
      templates: Array.from(
        { length: daysCount },
        (_, d) => cycle[d % cycle.length]!
      ),
      adaptationNote: withLegs
        ? "Con 5 o más días se añade un día de piernas cada tercera sesión para no dejar el tren inferior sin trabajo."
        : undefined,
    };
  }

  if (routineType === "libre") {
    const perDay = distributeMusclesAcrossDays(
      config.freeMuscles ?? [],
      daysCount
    );
    return {
      templates: perDay.map((muscles) => ({
        focusTitle: `Libre — ${muscles
          .map((id) => MUSCLE_DEFINITIONS[id].name)
          .join(", ")}`,
        targetMuscles: muscles,
        intensityBias: "hypertrophy" as const,
      })),
    };
  }

  if (isFormatType(routineType)) {
    return { templates: buildFormatTemplates(routineType, daysCount) };
  }

  if (routineType !== "fullbody") {
    throw new Error(`Tipo de rutina aún no soportado: ${routineType}`);
  }

  // Fullbody (1 to 7 days)
  const fullbodyTemplates: DayTemplate[] = [];
  for (let d = 0; d < daysCount; d += 1) {
    const isHighFrequencyRecovery = daysCount >= 5 && d % 2 === 1;
    const variantLabel = ["A", "B", "C", "D", "E", "F", "G"][d] ?? `${d + 1}`;
    fullbodyTemplates.push({
      focusTitle: isHighFrequencyRecovery
        ? `Fullbody ${variantLabel} — Flujo Balístico, Core y Acarreos`
        : `Fullbody ${variantLabel} — Fuerza Integral Kettlebell`,
      targetMuscles: ALL_MUSCLES,
      intensityBias: isHighFrequencyRecovery
        ? "conditioning"
        : d % 2 === 0
          ? "strength"
          : "hypertrophy",
    });
  }

  const adaptationNote =
    daysCount >= 5
      ? "Con 5 o más días de Fullbody se alternan sesiones de fuerza base con días de menor carga articular y acondicionamiento."
      : undefined;

  return { templates: fullbodyTemplates, adaptationNote };
}

function buildBlocksForDay(
  template: DayTemplate,
  durationMinutes: number,
  daySeed: number
): WorkoutBlock[] {
  const usedIds = new Set<string>();
  const blocks: WorkoutBlock[] = [];

  if (durationMinutes <= 5) {
    const exerciseCount = durationMinutes <= 2 ? 1 : 2;
    const selected = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      exerciseCount,
      usedIds,
      daySeed
    );
    blocks.push({
      id: "express-circuit",
      title: "Circuito Exprés Kettlebell",
      blockType: "conditioning",
      allocatedMinutes: durationMinutes,
      exercises: selected.map((ex) =>
        prescribeExercise(ex, durationMinutes, template.intensityBias, "conditioning")
      ),
    });
    return blocks;
  }

  if (durationMinutes <= 12) {
    const warmupMinutes = 2;
    const mainMinutes = durationMinutes - warmupMinutes;
    const warmupEx = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      1,
      usedIds,
      daySeed + 1,
      (ex) => ex.level === "Principiante" || ex.pattern === "Core"
    );
    const mainEx = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      durationMinutes >= 9 ? 3 : 2,
      usedIds,
      daySeed + 2
    );

    blocks.push(
      {
        id: "warmup",
        title: "Activación Inicial",
        blockType: "warmup",
        allocatedMinutes: warmupMinutes,
        exercises: warmupEx.map((ex) =>
          prescribeExercise(ex, durationMinutes, template.intensityBias, "warmup")
        ),
      },
      {
        id: "main-strength",
        title: "Bloque Principal",
        blockType: "strength",
        allocatedMinutes: mainMinutes,
        exercises: mainEx.map((ex) =>
          prescribeExercise(ex, durationMinutes, template.intensityBias, "strength")
        ),
      }
    );
    return blocks;
  }

  if (durationMinutes <= 25) {
    const warmupMinutes = 3;
    const conditioningMinutes = Math.max(4, Math.round(durationMinutes * 0.3));
    const mainMinutes = durationMinutes - warmupMinutes - conditioningMinutes;

    const warmupEx = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      1,
      usedIds,
      daySeed + 3,
      (ex) => ex.pattern === "Core" || ex.id === "kb-halo"
    );
    const mainEx = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      2,
      usedIds,
      daySeed + 4
    );
    const condEx = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      durationMinutes >= 20 ? 2 : 1,
      usedIds,
      daySeed + 5,
      (ex) =>
        ex.pattern === "Balístico" ||
        ex.pattern === "Acarreo" ||
        ex.pattern === "Core"
    );

    blocks.push(
      {
        id: "warmup",
        title: "Activación Articular",
        blockType: "warmup",
        allocatedMinutes: warmupMinutes,
        exercises: warmupEx.map((ex) =>
          prescribeExercise(ex, durationMinutes, template.intensityBias, "warmup")
        ),
      },
      {
        id: "main-strength",
        title: "Fuerza y Técnica Principal",
        blockType: "strength",
        allocatedMinutes: mainMinutes,
        exercises: mainEx.map((ex) =>
          prescribeExercise(ex, durationMinutes, template.intensityBias, "strength")
        ),
      },
      {
        id: "conditioning",
        title: "Bloque Metabólico y Core",
        blockType: "conditioning",
        allocatedMinutes: conditioningMinutes,
        exercises: condEx.map((ex) =>
          prescribeExercise(
            ex,
            durationMinutes,
            template.intensityBias,
            "conditioning"
          )
        ),
      }
    );
    return blocks;
  }

  if (durationMinutes <= 45) {
    const warmupMinutes = 5;
    const accessoryMinutes = Math.round(durationMinutes * 0.25);
    const conditioningMinutes = Math.round(durationMinutes * 0.22);
    const mainMinutes =
      durationMinutes - warmupMinutes - accessoryMinutes - conditioningMinutes;

    const warmupEx = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      1,
      usedIds,
      daySeed + 6,
      (ex) => ex.level === "Principiante"
    );
    const mainEx = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      2,
      usedIds,
      daySeed + 7
    );
    const accEx = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      2,
      usedIds,
      daySeed + 8
    );
    const condEx = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      1,
      usedIds,
      daySeed + 9,
      (ex) =>
        ex.pattern === "Balístico" ||
        ex.pattern === "Complejo" ||
        ex.pattern === "Acarreo"
    );

    blocks.push(
      {
        id: "warmup",
        title: "Calentamiento y Movilidad",
        blockType: "warmup",
        allocatedMinutes: warmupMinutes,
        exercises: warmupEx.map((ex) =>
          prescribeExercise(ex, durationMinutes, template.intensityBias, "warmup")
        ),
      },
      {
        id: "main-strength",
        title: "Bloque Principal de Fuerza",
        blockType: "strength",
        allocatedMinutes: mainMinutes,
        exercises: mainEx.map((ex) =>
          prescribeExercise(ex, durationMinutes, template.intensityBias, "strength")
        ),
      },
      {
        id: "accessory",
        title: "Trabajo Complementario",
        blockType: "accessory",
        allocatedMinutes: accessoryMinutes,
        exercises: accEx.map((ex) =>
          prescribeExercise(
            ex,
            durationMinutes,
            template.intensityBias,
            "accessory"
          )
        ),
      },
      {
        id: "conditioning",
        title: "Finisher Metabólico",
        blockType: "conditioning",
        allocatedMinutes: conditioningMinutes,
        exercises: condEx.map((ex) =>
          prescribeExercise(
            ex,
            durationMinutes,
            template.intensityBias,
            "conditioning"
          )
        ),
      }
    );
    return blocks;
  }

  // 46 to 60 minutes
  const warmupMinutes = 6;
  const cooldownMinutes = 4;
  const accessoryMinutes = Math.round(durationMinutes * 0.25);
  const conditioningMinutes = Math.round(durationMinutes * 0.2);
  const mainMinutes =
    durationMinutes -
    warmupMinutes -
    accessoryMinutes -
    conditioningMinutes -
    cooldownMinutes;

  const warmupEx = pickExercises(
    KETTLEBELL_EXERCISES,
    template,
    2,
    usedIds,
    daySeed + 10,
    (ex) => ex.level === "Principiante"
  );
  const mainEx = pickExercises(
    KETTLEBELL_EXERCISES,
    template,
    2,
    usedIds,
    daySeed + 11
  );
  const accEx = pickExercises(
    KETTLEBELL_EXERCISES,
    template,
    2,
    usedIds,
    daySeed + 12
  );
  const condEx = pickExercises(
    KETTLEBELL_EXERCISES,
    template,
    2,
    usedIds,
    daySeed + 13,
    (ex) =>
      ex.pattern === "Balístico" ||
      ex.pattern === "Complejo" ||
      ex.pattern === "Acarreo"
  );
  const coolEx = pickExercises(
    KETTLEBELL_EXERCISES,
    template,
    1,
    usedIds,
    daySeed + 14,
    (ex) => ex.pattern === "Core" || ex.pattern === "Acarreo"
  );

  blocks.push(
    {
      id: "warmup",
      title: "Calentamiento Articular",
      blockType: "warmup",
      allocatedMinutes: warmupMinutes,
      exercises: warmupEx.map((ex) =>
        prescribeExercise(ex, durationMinutes, template.intensityBias, "warmup")
      ),
    },
    {
      id: "main-strength",
      title: "Bloque Principal de Fuerza",
      blockType: "strength",
      allocatedMinutes: mainMinutes,
      exercises: mainEx.map((ex) =>
        prescribeExercise(ex, durationMinutes, template.intensityBias, "strength")
      ),
    },
    {
      id: "accessory",
      title: "Bloque Accesorio y Estabilidad",
      blockType: "accessory",
      allocatedMinutes: accessoryMinutes,
      exercises: accEx.map((ex) =>
        prescribeExercise(ex, durationMinutes, template.intensityBias, "accessory")
      ),
    },
    {
      id: "conditioning",
      title: "Acondicionamiento Kettlebell",
      blockType: "conditioning",
      allocatedMinutes: conditioningMinutes,
      exercises: condEx.map((ex) =>
        prescribeExercise(
          ex,
          durationMinutes,
          template.intensityBias,
          "conditioning"
        )
      ),
    },
    {
      id: "cooldown",
      title: "Control Postural y Respiración",
      blockType: "cooldown",
      allocatedMinutes: cooldownMinutes,
      exercises: coolEx.map((ex) =>
        prescribeExercise(ex, durationMinutes, "recovery", "cooldown")
      ),
    }
  );

  return blocks;
}

export function generateWeeklyRoutine(
  rawConfig: RoutineConfig
): WeeklyRoutine {
  const config = routineConfigSchema.parse(rawConfig);
  const { templates, adaptationNote } = buildDayTemplates(config);

  const days: DayWorkout[] = templates.map((template, index) => {
    const daySeed = config.seed * 31 + (index + 1) * 17;
    const blocks = isFormatType(config.routineType)
      ? buildFormatBlocks(
          config.routineType,
          template,
          config.durationMinutes,
          daySeed
        )
      : buildBlocksForDay(template, config.durationMinutes, daySeed);
    const totalMinutes = blocks.reduce(
      (acc, block) => acc + block.allocatedMinutes,
      0
    );

    return {
      dayNumber: index + 1,
      label: `Día ${index + 1}`,
      focusTitle: template.focusTitle,
      targetMuscles: template.targetMuscles,
      totalMinutes,
      blocks,
    };
  });

  const frequencyLabel =
    config.routineType === "ppl" || config.routineType === "upper_lower"
      ? `Frecuencia ${config.frequency}`
      : config.routineType === "fullbody"
        ? `Frecuencia ${config.daysCount}x semana`
        : config.routineType === "libre"
          ? "Selección libre"
          : isFormatType(config.routineType)
            ? `Formato ${ROUTINE_CATALOG[config.routineType].code}`
            : "División por grupos";

  return {
    config,
    routineLabel: ROUTINE_CATALOG[config.routineType].fullLabel,
    frequencyLabel,
    adaptationNote,
    generatedAtIso: new Date().toISOString(),
    days,
  };
}
