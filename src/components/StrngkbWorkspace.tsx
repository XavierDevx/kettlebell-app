"use client";

import { useMemo, useState } from "react";
import { StrngkbLogo } from "@/components/brand/StrngkbLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { RoutineConfigurator } from "@/components/routine/RoutineConfigurator";
import { RoutineViewer } from "@/components/routine/RoutineViewer";
import { MuscleExplorerSection } from "@/components/body-map/MuscleExercisePanel";
import { generateWeeklyRoutine } from "@/domain/routine-generator";
import { routineConfigSchema } from "@/domain/schemas";
import type { MuscleId, RoutineConfig } from "@/domain/types";

const INITIAL_CONFIG: RoutineConfig = {
  routineType: "ppl",
  frequency: 2,
  durationMinutes: 35,
  daysCount: 6,
  seed: 1,
};

export function StrngkbWorkspace() {
  const [config, setConfig] = useState<RoutineConfig>(INITIAL_CONFIG);
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleId[]>(["glutes"]);
  const [hoveredMuscle, setHoveredMuscle] = useState<MuscleId | null>(null);
  const [includeRelated, setIncludeRelated] = useState(true);
  const [multiSelect, setMultiSelect] = useState(false);

  const routine = useMemo(
    () =>
      routineConfigSchema.safeParse(config).success
        ? generateWeeklyRoutine(config)
        : null,
    [config]
  );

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
      {/* Header Industrial Sticky */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-technical)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] rounded-[2px]"
          >
            <StrngkbLogo />
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-2"
          >
            <a
              href="#generador-rutinas"
              className="px-3 py-2 font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
            >
              01. Generador de Rutinas
            </a>
            <a
              href="#mapa-muscular"
              className="px-3 py-2 font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
            >
              02. Mapa Corporal
            </a>
          </nav>

          <ThemeToggle />
        </div>

        {/* Barra de salto rápido en móvil */}
        <div className="md:hidden border-t border-[var(--border-technical)] bg-[var(--bg-canvas)] grid grid-cols-2">
          <a
            href="#generador-rutinas"
            className="text-center py-2 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)] border-r border-[var(--border-technical)]"
          >
            01. Rutinas
          </a>
          <a
            href="#mapa-muscular"
            className="text-center py-2 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)]"
          >
            02. Mapa Muscular
          </a>
        </div>
      </header>

      <main
        id="top"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8"
      >
        {/* Cabecera Técnica de Página */}
        <section className="border border-[var(--border-technical)] bg-[var(--bg-surface)] rounded-[3px] p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <p className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                MANUAL TÉCNICO DE ENTRENAMIENTO KETTLEBELL
              </p>
              <h1 className="text-2xl sm:text-4xl font-black text-[var(--text-primary)] mt-1.5">
                Planifica tu semana. Explora cada músculo.
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2 max-w-2xl">
                Configura divisiones Weider, Push/Pull/Legs, Upper/Lower o
                Fullbody de 1 a 60 minutos y de 1 a 7 días. Exporta en PDF o
                Excel y explora ejercicios directamente sobre el mapa corporal.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 font-mono-tech shrink-0">
              <div className="border border-[var(--border-technical)] bg-[var(--bg-canvas)] rounded-[2px] px-3 py-2">
                <span className="block text-[10px] uppercase text-[var(--text-secondary)]">
                  Duración
                </span>
                <span className="text-base font-bold text-[var(--text-primary)]">
                  {config.durationMinutes}m
                </span>
              </div>
              <div className="border border-[var(--border-technical)] bg-[var(--bg-canvas)] rounded-[2px] px-3 py-2">
                <span className="block text-[10px] uppercase text-[var(--text-secondary)]">
                  Semana
                </span>
                <span className="text-base font-bold text-[var(--text-primary)]">
                  {config.daysCount}D
                </span>
              </div>
              <div className="border border-[var(--border-technical)] bg-[var(--bg-canvas)] rounded-[2px] px-3 py-2">
                <span className="block text-[10px] uppercase text-[var(--text-secondary)]">
                  Grupos
                </span>
                <span className="text-base font-bold text-[var(--accent-primary)]">
                  12 Zonas
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Bloque 1: Generador y Rutina */}
        <div id="generador-rutinas" className="space-y-5 scroll-mt-24">
          <RoutineConfigurator config={config} onChange={setConfig} />
          {routine && <RoutineViewer routine={routine} />}
        </div>

        {/* Bloque 2: Mapa Corporal Interactivo */}
        <div className="scroll-mt-24">
          <MuscleExplorerSection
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
      </main>

      <footer className="border-t border-[var(--border-technical)] bg-[var(--bg-surface)] py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
          <span className="font-mono-tech font-bold uppercase text-[var(--text-primary)]">
            STRNG:KB // SISTEMA KETTLEBELL
          </span>
          <span>
            Entrenamiento funcional, división modular y exportación directa PDF /
            Excel.
          </span>
        </div>
      </footer>
    </div>
  );
}
