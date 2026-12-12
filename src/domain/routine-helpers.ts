import type {
  KettlebellExercise,
  MuscleId,
  PrescribedExercise,
  WorkoutBlock,
} from "./types";

export interface DayTemplate {
  focusTitle: string;
  targetMuscles: readonly MuscleId[];
  intensityBias: "strength" | "hypertrophy" | "conditioning" | "recovery";
}

export function seededRandom(seed: number): () => number {
  let state = (seed + 1) >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  const rand = seededRandom(seed);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const temp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = temp;
  }
  return copy;
}

export function scoreExerciseForDay(
  exercise: KettlebellExercise,
  template: DayTemplate
): number {
  let score = 0;
  for (const muscle of template.targetMuscles) {
    if (exercise.primaryMuscles.includes(muscle)) {
      score += 4;
    } else if (exercise.secondaryMuscles.includes(muscle)) {
      score += 1.5;
    }
  }

  if (
    template.intensityBias === "strength" &&
    (exercise.pattern === "Sentadilla" ||
      exercise.pattern === "Bisagra" ||
      exercise.pattern === "Empuje" ||
      exercise.pattern === "Tracción")
  ) {
    score += 2;
  }

  if (
    template.intensityBias === "conditioning" &&
    (exercise.pattern === "Balístico" ||
      exercise.pattern === "Complejo" ||
      exercise.pattern === "Acarreo")
  ) {
    score += 2.5;
  }

  if (
    template.intensityBias === "recovery" &&
    (exercise.pattern === "Core" ||
      exercise.pattern === "Acarreo" ||
      exercise.level === "Principiante")
  ) {
    score += 3;
  }

  return score;
}

export function prescribeExercise(
  exercise: KettlebellExercise,
  durationMinutes: number,
  bias: DayTemplate["intensityBias"],
  blockType: WorkoutBlock["blockType"]
): PrescribedExercise {
  const timeScale = durationMinutes <= 10 ? 0.5 : durationMinutes <= 25 ? 0.75 : 1;
  let sets = Math.max(2, Math.round(exercise.defaultSets * timeScale));
  let repsOrTime = exercise.defaultRepsOrTime;
  let restSeconds = exercise.defaultRestSeconds;
  let intensityCue = "RPE 7–8 · Control técnico limpio";

  if (durationMinutes <= 5) {
    sets = 2;
    repsOrTime =
      exercise.pattern === "Balístico" || exercise.pattern === "Acarreo"
        ? "30s trabajo"
        : "8-10 reps";
    restSeconds = 20;
    intensityCue = "Formato exprés continuo · Transiciones rápidas";
  } else if (blockType === "warmup") {
    sets = 2;
    repsOrTime = exercise.pattern === "Core" ? "6/lado" : "8-10 reps";
    restSeconds = 30;
    intensityCue = "Carga ligera · Activación y movilidad articular";
  } else if (blockType === "conditioning") {
    sets = Math.max(2, Math.min(4, sets));
    restSeconds = Math.min(45, restSeconds);
    intensityCue = "Ritmo constante · Densidad metabólica";
  } else if (bias === "strength") {
    intensityCue = "RPE 8 · Pausa firme y máxima tensión";
  } else if (bias === "recovery") {
    sets = 2;
    restSeconds = 45;
    intensityCue = "RPE 5–6 · Fluidez respiratoria y control";
  }

  return {
    exercise,
    sets,
    repsOrTime,
    restSeconds,
    intensityCue,
  };
}

export function pickExercises(
  pool: readonly KettlebellExercise[],
  template: DayTemplate,
  count: number,
  usedIds: Set<string>,
  seed: number,
  predicate?: (ex: KettlebellExercise) => boolean
): KettlebellExercise[] {
  const candidates = shuffleWithSeed(pool, seed)
    .filter((ex) => !usedIds.has(ex.id) && (predicate ? predicate(ex) : true))
    .map((ex) => ({ ex, score: scoreExerciseForDay(ex, template) }))
    .sort((a, b) => b.score - a.score);

  const chosen: KettlebellExercise[] = [];
  for (const item of candidates) {
    if (chosen.length >= count) break;
    chosen.push(item.ex);
    usedIds.add(item.ex.id);
  }

  if (chosen.length < count) {
    const fallback = shuffleWithSeed(pool, seed + 17).filter(
      (ex) => !usedIds.has(ex.id)
    );
    for (const ex of fallback) {
      if (chosen.length >= count) break;
      chosen.push(ex);
      usedIds.add(ex.id);
    }
  }

  return chosen;
}

