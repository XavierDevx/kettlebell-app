export const MUSCLE_IDS = [
  "shoulders",
  "chest",
  "upper_back",
  "biceps",
  "triceps",
  "forearms",
  "core",
  "lower_back",
  "quads",
  "glutes",
  "hamstrings",
  "calves",
] as const;

export type MuscleId = (typeof MUSCLE_IDS)[number];

export type BodyView = "front" | "back" | "both";

export interface MuscleDefinition {
  id: MuscleId;
  name: string;
  anatomicalName: string;
  view: BodyView;
  relatedMuscles: readonly MuscleId[];
  biomechanicsNote: string;
}

export const ROUTINE_TYPES = [
  "weider",
  "ppl",
  "upper_lower",
  "fullbody",
] as const;

export type RoutineType = (typeof ROUTINE_TYPES)[number];

export type FrequencyOption = 1 | 2;

export type MovementPattern =
  | "Bisagra"
  | "Sentadilla"
  | "Empuje"
  | "Tracción"
  | "Acarreo"
  | "Core"
  | "Balístico"
  | "Complejo";

export type DifficultyLevel = "Principiante" | "Intermedio" | "Avanzado";

export interface KettlebellExercise {
  id: string;
  name: string;
  pattern: MovementPattern;
  level: DifficultyLevel;
  primaryMuscles: readonly MuscleId[];
  secondaryMuscles: readonly MuscleId[];
  equipmentNote: string;
  cues: readonly string[];
  defaultSets: number;
  defaultRepsOrTime: string;
  defaultRestSeconds: number;
}

export interface RoutineConfig {
  routineType: RoutineType;
  frequency: FrequencyOption;
  durationMinutes: number;
  daysCount: number;
  seed: number;
}

export interface PrescribedExercise {
  exercise: KettlebellExercise;
  sets: number;
  repsOrTime: string;
  restSeconds: number;
  intensityCue: string;
}

export interface WorkoutBlock {
  id: string;
  title: string;
  blockType: "warmup" | "strength" | "conditioning" | "accessory" | "cooldown";
  allocatedMinutes: number;
  exercises: readonly PrescribedExercise[];
}

export interface DayWorkout {
  dayNumber: number;
  label: string;
  focusTitle: string;
  targetMuscles: readonly MuscleId[];
  totalMinutes: number;
  blocks: readonly WorkoutBlock[];
}

export interface WeeklyRoutine {
  config: RoutineConfig;
  routineLabel: string;
  frequencyLabel: string;
  adaptationNote?: string;
  generatedAtIso: string;
  days: readonly DayWorkout[];
}

export type ThemeMode = "light" | "dark";
