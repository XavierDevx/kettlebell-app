"use client";

import { useMemo } from "react";
import { RoutineConfigurator } from "@/components/routine/RoutineConfigurator";
import { RoutineViewer } from "@/components/routine/RoutineViewer";
import { generateWeeklyRoutine } from "@/domain/routine-generator";
import { routineConfigSchema } from "@/domain/schemas";
import type { RoutineConfig } from "@/domain/types";

interface PlannerViewProps {
  config: RoutineConfig;
  onChange: (next: RoutineConfig) => void;
}

const STAT_CLASS =
  "border border-[var(--border-technical)] bg-[var(--bg-canvas)] rounded-[2px] px-3 py-2";

export function PlannerView({ config, onChange }: PlannerViewProps) {
  const routine = useMemo(
    () =>
      routineConfigSchema.safeParse(config).success
        ? generateWeeklyRoutine(config)
        : null,
    [config]
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="border border-[var(--border-technical)] bg-[var(--bg-surface)] rounded-[3px] p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              MANUAL TÉCNICO DE ENTRENAMIENTO KETTLEBELL
            </p>
            <h1 className="text-2xl sm:text-4xl font-black text-[var(--text-primary)] mt-1.5">
              Planifica tu semana.
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2 max-w-2xl">
              Elige una división (Weider, PPL, Upper/Lower, Fullbody, Arnold,
              Push–Pull), un formato (EMOM, AMRAP, Tabata, Circuito) o arma la
              tuya en modo Libre. De 1 a 60 minutos y de 1 a 7 días, con
              exportación a PDF o Excel. Para ver cómo se hace cada ejercicio,
              entra en el modo Ejercicios.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono-tech shrink-0">
            <div className={STAT_CLASS}>
              <span className="block text-[10px] uppercase text-[var(--text-secondary)]">
                Duración
              </span>
              <span className="text-base font-bold text-[var(--text-primary)]">
                {config.durationMinutes}m
              </span>
            </div>
            <div className={STAT_CLASS}>
              <span className="block text-[10px] uppercase text-[var(--text-secondary)]">
                Semana
              </span>
              <span className="text-base font-bold text-[var(--text-primary)]">
                {config.daysCount}D
              </span>
            </div>
            <div className={STAT_CLASS}>
              <span className="block text-[10px] uppercase text-[var(--text-secondary)]">
                Estilos
              </span>
              <span className="text-base font-bold text-[var(--accent-primary)]">
                11 Tipos
              </span>
            </div>
          </div>
        </div>
      </section>

      <RoutineConfigurator config={config} onChange={onChange} />
      {routine && <RoutineViewer routine={routine} />}
    </div>
  );
}
