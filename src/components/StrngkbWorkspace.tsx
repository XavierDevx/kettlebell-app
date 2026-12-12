"use client";

import { useState } from "react";
import { ModeTabs } from "@/components/ModeTabs";
import { StrngkbLogo } from "@/components/brand/StrngkbLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ExercisesView } from "@/components/views/ExercisesView";
import { PlannerView } from "@/components/views/PlannerView";
import type { MuscleId, RoutineConfig } from "@/domain/types";
import { useHashMode } from "@/lib/use-hash-mode";

const INITIAL_CONFIG: RoutineConfig = {
  routineType: "ppl",
  frequency: 2,
  durationMinutes: 35,
  daysCount: 6,
  seed: 1,
};

export function StrngkbWorkspace() {
  const [mode, setMode] = useHashMode();
  const [config, setConfig] = useState<RoutineConfig>(INITIAL_CONFIG);
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleId[]>(["glutes"]);
  const [hoveredMuscle, setHoveredMuscle] = useState<MuscleId | null>(null);
  const [includeRelated, setIncludeRelated] = useState(true);
  const [multiSelect, setMultiSelect] = useState(false);

  const handleSelectMuscle = (muscleId: MuscleId) => {
    setSelectedMuscles((prev) => {
      if (!multiSelect) {
        return [muscleId];
      }
      if (prev.includes(muscleId)) {
        return prev.length > 1 ? prev.filter((id) => id !== muscleId) : prev;
      }
      return [...prev, muscleId];
    });
  };

  const handleScrubMuscle = (muscleId: MuscleId) => {
    setSelectedMuscles((prev) => {
      if (!multiSelect) {
        return [muscleId];
      }
      return prev.includes(muscleId) ? prev : [...prev, muscleId];
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[var(--border-technical)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 md:py-0 md:h-16 flex flex-wrap md:flex-nowrap items-center justify-between gap-x-4 gap-y-2">
          <div className="rounded-[2px]">
            <StrngkbLogo />
          </div>

          <div className="order-3 w-full md:order-none md:w-auto">
            <ModeTabs mode={mode} onChange={setMode} />
          </div>

          <ThemeToggle />
        </div>
      </header>

      <main
        id="top"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
      >
        {mode === "planificador" ? (
          <div
            role="tabpanel"
            id="panel-planificador"
            aria-labelledby="tab-planificador"
          >
            <PlannerView config={config} onChange={setConfig} />
          </div>
        ) : (
          <div
            role="tabpanel"
            id="panel-ejercicios"
            aria-labelledby="tab-ejercicios"
          >
            <ExercisesView
              selectedMuscles={selectedMuscles}
              hoveredMuscle={hoveredMuscle}
              includeRelated={includeRelated}
              multiSelect={multiSelect}
              onHoverMuscle={setHoveredMuscle}
              onSelectMuscle={handleSelectMuscle}
              onScrubMuscle={handleScrubMuscle}
              onToggleIncludeRelated={() => setIncludeRelated((prev) => !prev)}
              onToggleMultiSelect={() => setMultiSelect((prev) => !prev)}
              onClearSelection={() => setSelectedMuscles(["glutes"])}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-[var(--border-technical)] bg-[var(--bg-surface)] py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
          <span className="font-mono-tech font-bold uppercase text-[var(--text-primary)]">
            STRNG:KB // SISTEMA KETTLEBELL
          </span>
          <span>
            Entrenamiento funcional, división modular y exportación directa PDF /
            Excel. Fotos de ejercicios:{" "}
            <a
              href="https://github.com/yuhonas/free-exercise-db"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[var(--accent-primary)]"
            >
              free-exercise-db
            </a>{" "}
            (dominio público).
          </span>
        </div>
      </footer>
    </div>
  );
}
