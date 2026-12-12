"use client";

import { ExerciseCatalog } from "@/components/exercises/ExerciseCatalog";
import {
  MuscleExplorerSection,
  type MuscleExplorerSectionProps,
} from "@/components/body-map/MuscleExercisePanel";

export function ExercisesView(props: MuscleExplorerSectionProps) {
  return (
    <div className="space-y-6 sm:space-y-8">
      <h1 className="sr-only">Ejercicios de kettlebell: anatomía y catálogo</h1>
      <MuscleExplorerSection {...props} />
      <ExerciseCatalog />
    </div>
  );
}
