import type { KettlebellExercise, MuscleDefinition, MuscleId } from "./types";

export const MUSCLE_DEFINITIONS: Record<MuscleId, MuscleDefinition> = {
  shoulders: {
    id: "shoulders",
    name: "Hombros",
    anatomicalName: "Deltoides (Anterior, Lateral y Posterior)",
    view: "both",
    relatedMuscles: ["upper_back", "chest", "triceps", "core"],
    biomechanicsNote:
      "Estabilizan la carga sobre la cabeza en press, snatch, halo y Turkish Get-Up.",
  },
  chest: {
    id: "chest",
    name: "Pectorales",
    anatomicalName: "Pectoral Mayor y Menor",
    view: "front",
    relatedMuscles: ["shoulders", "triceps", "core"],
    biomechanicsNote:
      "Protagonistas en empujes horizontales desde el suelo (floor press) y flexiones en agarre cerrado.",
  },
  upper_back: {
    id: "upper_back",
    name: "Espalda Alta",
    anatomicalName: "Dorsal Ancho, Trapecio y Romboides",
    view: "back",
    relatedMuscles: ["shoulders", "biceps", "forearms", "lower_back"],
    biomechanicsNote:
      "Controlan la retracción escapular en remos, cleans, swings y acarreos pesados.",
  },
  biceps: {
    id: "biceps",
    name: "Bíceps",
    anatomicalName: "Bíceps Braquial y Braquial",
    view: "front",
    relatedMuscles: ["upper_back", "forearms", "shoulders"],
    biomechanicsNote:
      "Asisten en la tracción de remos, posición rack y flexiones de codo con agarre crush o bottom-up.",
  },
  triceps: {
    id: "triceps",
    name: "Tríceps",
    anatomicalName: "Tríceps Braquial",
    view: "back",
    relatedMuscles: ["chest", "shoulders", "core"],
    biomechanicsNote:
      "Ejecutan el bloqueo superior en presses verticales, floor press y extensiones sobre la cabeza.",
  },
  forearms: {
    id: "forearms",
    name: "Antebrazos y Agarre",
    anatomicalName: "Flexores y Extensores del Carpo",
    view: "both",
    relatedMuscles: ["upper_back", "biceps", "shoulders"],
    biomechanicsNote:
      "El asa gruesa y centro de masa desplazado de la kettlebell exigen agarre continuo y control de muñeca.",
  },
  core: {
    id: "core",
    name: "Core y Oblicuos",
    anatomicalName: "Recto Abdominal, Oblicuos y Transverso",
    view: "front",
    relatedMuscles: ["lower_back", "glutes", "shoulders"],
    biomechanicsNote:
      "Transfieren fuerza entre tren inferior y superior resistiendo rotación en cargas unilaterales.",
  },
  lower_back: {
    id: "lower_back",
    name: "Zona Lumbar",
    anatomicalName: "Erectores Espinales y Cuadrado Lumbar",
    view: "back",
    relatedMuscles: ["glutes", "hamstrings", "core", "upper_back"],
    biomechanicsNote:
      "Protegen la columna neutra durante bisagras de cadera balísticas, pesos muertos y acarreos.",
  },
  quads: {
    id: "quads",
    name: "Cuádriceps",
    anatomicalName: "Cuádriceps Femoral",
    view: "front",
    relatedMuscles: ["glutes", "calves", "core"],
    biomechanicsNote:
      "Impulsan la extensión de rodilla en goblet squats, front squats, zancadas y push press.",
  },
  glutes: {
    id: "glutes",
    name: "Glúteos",
    anatomicalName: "Glúteo Mayor y Medio",
    view: "back",
    relatedMuscles: ["hamstrings", "lower_back", "quads", "core"],
    biomechanicsNote:
      "Motor principal de la extensión explosiva de cadera en swings, cleans, snatches y sentadillas.",
  },
  hamstrings: {
    id: "hamstrings",
    name: "Isquiotibiales",
    anatomicalName: "Bíceps Femoral, Semitendinoso y Semimembranoso",
    view: "back",
    relatedMuscles: ["glutes", "lower_back", "calves"],
    biomechanicsNote:
      "Frenan y cargan la bisagra de cadera en swings, pesos muertos rumanos y trabajo unilateral.",
  },
  calves: {
    id: "calves",
    name: "Pantorrillas",
    anatomicalName: "Gastrocnemio y Sóleo",
    view: "back",
    relatedMuscles: ["quads", "hamstrings", "glutes"],
    biomechanicsNote:
      "Aportan estabilidad de tobillo, empuje explosivo y resistencia plantar bajo carga.",
  },
};

export const MUSCLE_LIST: readonly MuscleDefinition[] = Object.values(
  MUSCLE_DEFINITIONS
);

export function getMuscleDefinition(muscleId: MuscleId): MuscleDefinition {
  return MUSCLE_DEFINITIONS[muscleId];
}

export function getRelatedMuscleSet(
  selectedIds: readonly MuscleId[]
): Set<MuscleId> {
  const selectedSet = new Set(selectedIds);
  const related = new Set<MuscleId>();

  for (const id of selectedIds) {
    const def = MUSCLE_DEFINITIONS[id];
    for (const rel of def.relatedMuscles) {
      if (!selectedSet.has(rel)) {
        related.add(rel);
      }
    }
  }

  return related;
}

export interface MuscleExerciseMatch {
  exercise: KettlebellExercise;
  matchKind: "primary" | "secondary" | "related";
  matchedMuscles: readonly MuscleId[];
}

export function filterExercisesByMuscles(
  exercises: readonly KettlebellExercise[],
  selectedIds: readonly MuscleId[],
  includeRelated: boolean
): MuscleExerciseMatch[] {
  if (selectedIds.length === 0) {
    return exercises.map((exercise) => ({
      exercise,
      matchKind: "primary",
      matchedMuscles: exercise.primaryMuscles,
    }));
  }

  const selectedSet = new Set(selectedIds);
  const relatedSet = includeRelated
    ? getRelatedMuscleSet(selectedIds)
    : new Set<MuscleId>();

  const matches: MuscleExerciseMatch[] = [];

  for (const exercise of exercises) {
    const primaryHits = exercise.primaryMuscles.filter((m) =>
      selectedSet.has(m)
    );
    if (primaryHits.length > 0) {
      matches.push({
        exercise,
        matchKind: "primary",
        matchedMuscles: primaryHits,
      });
      continue;
    }

    const secondaryHits = exercise.secondaryMuscles.filter((m) =>
      selectedSet.has(m)
    );
    if (secondaryHits.length > 0) {
      matches.push({
        exercise,
        matchKind: "secondary",
        matchedMuscles: secondaryHits,
      });
      continue;
    }

    if (includeRelated) {
      const relatedPrimaryHits = exercise.primaryMuscles.filter((m) =>
        relatedSet.has(m)
      );
      if (relatedPrimaryHits.length > 0) {
        matches.push({
          exercise,
          matchKind: "related",
          matchedMuscles: relatedPrimaryHits,
        });
      }
    }
  }

  const priorityOrder: Record<MuscleExerciseMatch["matchKind"], number> = {
    primary: 0,
    secondary: 1,
    related: 2,
  };

  return matches.sort(
    (a, b) => priorityOrder[a.matchKind] - priorityOrder[b.matchKind]
  );
}
