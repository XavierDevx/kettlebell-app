import { KETTLEBELL_EXERCISES } from "./kettlebell-exercises";
import { ROUTINE_CATALOG } from "./routine-catalog";
import {
  pickExercises,
  prescribeExercise,
  type DayTemplate,
} from "./routine-helpers";
import type {
  FormatKind,
  KettlebellExercise,
  PrescribedExercise,
  WorkoutBlock,
} from "./types";

const FORMAT_FOCUS: readonly { title: string; muscles: DayTemplate["targetMuscles"] }[] = [
  { title: "Empuje y Core", muscles: ["chest", "shoulders", "triceps", "core"] },
  {
    title: "Tracción y Bisagra",
    muscles: ["upper_back", "biceps", "hamstrings", "glutes", "lower_back"],
  },
  { title: "Piernas y Core", muscles: ["quads", "glutes", "calves", "core"] },
  {
    title: "Balístico y Hombros",
    muscles: ["glutes", "hamstrings", "shoulders", "core"],
  },
];

/** Un día por cada `daysCount`, rotando el foco para variar el estímulo. */
export function buildFormatTemplates(
  format: FormatKind,
  daysCount: number
): DayTemplate[] {
  const code = ROUTINE_CATALOG[format].code;
  return Array.from({ length: daysCount }, (_, d) => {
    const focus = FORMAT_FOCUS[d % FORMAT_FOCUS.length]!;
    return {
      focusTitle: `${code} — ${focus.title}`,
      targetMuscles: focus.muscles,
      intensityBias: "conditioning" as const,
    };
  });
}

function prescribeProtocol(
  exercises: readonly KettlebellExercise[],
  template: DayTemplate,
  durationMinutes: number,
  override: (base: PrescribedExercise) => PrescribedExercise
): PrescribedExercise[] {
  return exercises.map((ex) =>
    override(
      prescribeExercise(ex, durationMinutes, template.intensityBias, "conditioning")
    )
  );
}

function cooldownBlock(
  minutes: number,
  template: DayTemplate,
  usedIds: Set<string>,
  seed: number
): WorkoutBlock {
  const picked = pickExercises(
    KETTLEBELL_EXERCISES,
    { ...template, intensityBias: "recovery" },
    1,
    usedIds,
    seed,
    (ex) => ex.pattern === "Core" || ex.level === "Principiante"
  );
  return {
    id: "cooldown",
    title: "Vuelta a la Calma",
    blockType: "cooldown",
    allocatedMinutes: minutes,
    exercises: picked.map((ex) =>
      prescribeExercise(ex, 30, "recovery", "cooldown")
    ),
  };
}

/**
 * Bloques de un día en formato cronometrado. Invariante: la suma de
 * `allocatedMinutes` es exactamente `durationMinutes`, y cada bloque lleva
 * al menos un ejercicio.
 */
export function buildFormatBlocks(
  format: FormatKind,
  template: DayTemplate,
  durationMinutes: number,
  daySeed: number
): WorkoutBlock[] {
  const usedIds = new Set<string>();
  const blocks: WorkoutBlock[] = [];

  const warmupMinutes =
    durationMinutes <= 5 ? 0 : Math.min(3, Math.max(1, Math.round(durationMinutes * 0.15)));
  const protocolMinutes = durationMinutes - warmupMinutes;

  if (warmupMinutes > 0) {
    const warmupEx = pickExercises(
      KETTLEBELL_EXERCISES,
      template,
      1,
      usedIds,
      daySeed + 1,
      (ex) => ex.level === "Principiante" || ex.pattern === "Core"
    );
    blocks.push({
      id: "warmup",
      title: "Activación Inicial",
      blockType: "warmup",
      allocatedMinutes: warmupMinutes,
      exercises: warmupEx.map((ex) =>
        prescribeExercise(ex, durationMinutes, template.intensityBias, "warmup")
      ),
    });
  }

  const pick = (count: number) =>
    pickExercises(KETTLEBELL_EXERCISES, template, count, usedIds, daySeed + 2);

  let protocolBlock: WorkoutBlock;
  let leftover = 0;

  if (format === "emom") {
    const chosen = pick(protocolMinutes < 10 ? 2 : 3);
    const rounds = Math.ceil(protocolMinutes / chosen.length);
    protocolBlock = {
      id: "protocol",
      title: "EMOM — Cada Minuto en el Minuto",
      blockType: "conditioning",
      allocatedMinutes: protocolMinutes,
      protocol: {
        kind: "emom",
        summary: `EMOM ${protocolMinutes} min · cambia de ejercicio cada minuto`,
      },
      exercises: prescribeProtocol(chosen, template, durationMinutes, (base) => ({
        ...base,
        sets: rounds,
        repsOrTime: "Al inicio de cada minuto",
        restSeconds: 0,
        intensityCue: "El resto del minuto es tu descanso",
      })),
    };
  } else if (format === "amrap") {
    const chosen = pick(protocolMinutes < 8 ? 2 : 3);
    protocolBlock = {
      id: "protocol",
      title: "AMRAP — Máximas Rondas",
      blockType: "conditioning",
      allocatedMinutes: protocolMinutes,
      protocol: {
        kind: "amrap",
        summary: `AMRAP ${protocolMinutes} min · máximas rondas`,
      },
      exercises: prescribeProtocol(chosen, template, durationMinutes, (base) => ({
        ...base,
        sets: 1,
        restSeconds: 0,
        intensityCue: "Sin pausa entre ejercicios · anota tus rondas",
      })),
    };
  } else if (format === "tabata") {
    const count = Math.max(1, Math.min(4, Math.floor(protocolMinutes / 4)));
    const chosen = pick(count);
    const cycleMinutes = chosen.length * 4;
    const cycles = Math.max(1, Math.floor(protocolMinutes / cycleMinutes));
    const used = protocolMinutes < 4 ? protocolMinutes : cycles * cycleMinutes;
    const rounds = protocolMinutes < 4 ? protocolMinutes * 2 : 8;
    leftover = protocolMinutes - used;
    protocolBlock = {
      id: "protocol",
      title: "Tabata — 20/10",
      blockType: "conditioning",
      allocatedMinutes: used,
      protocol: {
        kind: "tabata",
        summary: `Tabata · 20 s trabajo / 10 s descanso × ${rounds} rondas${
          cycles > 1 ? ` · ${cycles} vueltas` : ""
        }`,
      },
      exercises: prescribeProtocol(chosen, template, durationMinutes, (base) => ({
        ...base,
        sets: cycles,
        repsOrTime: `20s trabajo × ${rounds}`,
        restSeconds: 10,
        intensityCue: "Máxima intensidad sostenida",
      })),
    };
  } else {
    const stations = Math.max(1, Math.min(protocolMinutes < 8 ? 3 : 4, protocolMinutes));
    const chosen = pick(stations);
    const laps = Math.max(1, Math.floor(protocolMinutes / chosen.length));
    const used = laps * chosen.length;
    leftover = protocolMinutes - used;
    protocolBlock = {
      id: "protocol",
      title: "Circuito — Estaciones",
      blockType: "conditioning",
      allocatedMinutes: used,
      protocol: {
        kind: "circuito",
        summary: `Circuito ${laps} ${laps === 1 ? "vuelta" : "vueltas"} · 40 s / 20 s`,
      },
      exercises: prescribeProtocol(chosen, template, durationMinutes, (base) => ({
        ...base,
        sets: laps,
        repsOrTime: "40s trabajo",
        restSeconds: 20,
        intensityCue: "Ritmo constante · pasa a la siguiente estación",
      })),
    };
  }

  blocks.push(protocolBlock);
  if (leftover > 0) {
    blocks.push(cooldownBlock(leftover, template, usedIds, daySeed + 3));
  }
  return blocks;
}
