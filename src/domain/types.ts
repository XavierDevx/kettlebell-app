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
  "libre",
  "arnold",
  "push_pull",
  "emom",
  "amrap",
  "tabata",
  "circuito",
] as const;

export type RoutineType = (typeof ROUTINE_TYPES)[number];

/** division = reparto de músculos; libre = elige el usuario; formato = protocolo de trabajo. */
export type RoutineFamily = "division" | "libre" | "formato";

export type FormatKind = "emom" | "amrap" | "tabata" | "circuito";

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
  /** Carpeta bajo `public/exercises/` con las imágenes 0.jpg (inicio) y 1.jpg (final). */
  illustration?: { dir: string };
  /** ID de un vídeo de YouTube curado; si falta se enlaza una búsqueda. */
  videoId?: string;
}

export interface RoutineConfig {
  routineType: RoutineType;
  frequency: FrequencyOption;
  durationMinutes: number;
  daysCount: number;
  seed: number;
  /** Músculos elegidos por el usuario; solo se usa con `routineType: "libre"`. */
  freeMuscles?: readonly MuscleId[];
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
  /** Presente en bloques de formato (EMOM, AMRAP, Tabata, Circuito). */
  protocol?: { kind: FormatKind; summary: string };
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
