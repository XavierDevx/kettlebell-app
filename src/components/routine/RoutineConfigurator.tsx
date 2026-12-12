"use client";

import { ArrowsClockwise, Clock, CalendarBlank, Barbell } from "@phosphor-icons/react";
import type { FrequencyOption, RoutineConfig, RoutineType } from "@/domain/types";

interface RoutineConfiguratorProps {
  config: RoutineConfig;
  onChange: (next: RoutineConfig) => void;
}

const ROUTINE_OPTIONS: readonly {
  value: RoutineType;
  code: string;
  label: string;
  hint: string;
}[] = [
  {
    value: "weider",
    code: "WEIDER",
    label: "Weider",
    hint: "Por grupos musculares",
  },
  {
    value: "ppl",
    code: "PPL",
    label: "Push / Pull / Legs",
    hint: "Empuje, tracción y pierna",
  },
  {
    value: "upper_lower",
    code: "UPPER / LOWER",
    label: "Upper - Lower",
    hint: "Tren superior e inferior",
  },
  {
    value: "fullbody",
    code: "FULLBODY",
    label: "Fullbody",
    hint: "Cuerpo completo cada día",
  },
];

const DURATION_PRESETS = [10, 20, 30, 45, 60] as const;
const DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 7] as const;

export function RoutineConfigurator({
  config,
  onChange,
}: RoutineConfiguratorProps) {
  const supportsFrequency =
    config.routineType === "ppl" || config.routineType === "upper_lower";

  const handleRoutineTypeChange = (routineType: RoutineType) => {
    onChange({ ...config, routineType });
  };

  const handleFrequencyChange = (frequency: FrequencyOption) => {
    onChange({ ...config, frequency });
  };

  const handleDurationChange = (rawValue: number) => {
    const clamped = Math.min(60, Math.max(1, Math.round(rawValue) || 1));
    onChange({ ...config, durationMinutes: clamped });
  };

  const handleDaysChange = (daysCount: number) => {
    onChange({ ...config, daysCount });
  };

  const handleRegenerate = () => {
    onChange({ ...config, seed: (config.seed + 1) % 100_000 });
  };

  return (
    <section
      aria-labelledby="configurator-heading"
      className="border border-[var(--border-technical)] bg-[var(--bg-surface)] rounded-[3px] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-technical)]">
        <div>
          <p className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            01 // Parámetros de Rutina
          </p>
          <h2
            id="configurator-heading"
            className="text-xl sm:text-2xl font-black text-[var(--text-primary)] mt-1"
          >
            Configurar Plan Kettlebell
          </h2>
        </div>

        <button
          type="button"
          onClick={handleRegenerate}
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-[3px] border border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
        >
          <ArrowsClockwise size={16} weight="bold" aria-hidden="true" />
          <span className="font-mono-tech text-xs font-bold uppercase">
            Variar ejercicios
          </span>
        </button>
      </div>

      <div className="mt-5 space-y-6">
        {/* Tipo de rutina */}
        <div>
          <div className="flex items-center gap-2 mb-2.5">
            <Barbell size={16} weight="bold" aria-hidden="true" className="text-[var(--accent-primary)]" />
            <span className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Tipo de rutina
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {ROUTINE_OPTIONS.map((option) => {
              const isSelected = config.routineType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleRoutineTypeChange(option.value)}
                  aria-pressed={isSelected}
                  className={`text-left min-h-[64px] p-3 rounded-[3px] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                    isSelected
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                      : "border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <span
                    className={`block font-mono-tech text-[11px] font-bold uppercase tracking-wider ${
                      isSelected ? "text-white/90" : "text-[var(--accent-primary)]"
                    }`}
                  >
                    {option.code}
                  </span>
                  <span className="block font-bold text-sm mt-0.5">
                    {option.label}
                  </span>
                  <span
                    className={`block text-xs mt-0.5 ${
                      isSelected ? "text-white/85" : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {option.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Frecuencia (cuando aplica) + Días + Duración */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Frecuencia */}
          <div className="lg:col-span-4">
            <span className="block font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
              Frecuencia semanal
            </span>
            {supportsFrequency ? (
              <div className="grid grid-cols-2 gap-2">
                {([1, 2] as const).map((freq) => {
                  const active = config.frequency === freq;
                  return (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => handleFrequencyChange(freq)}
                      aria-pressed={active}
                      className={`min-h-[48px] px-3 py-2 rounded-[3px] border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                        active
                          ? "border-[var(--border-strong)] bg-[var(--text-primary)] text-[var(--bg-surface)]"
                          : "border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span className="font-mono-tech text-xs font-bold uppercase block">
                        Frecuencia {freq}
                      </span>
                      <span
                        className={`text-[11px] block ${
                          active
                            ? "text-[var(--bg-surface)]/80"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {freq === 1 ? "1 estímulo/ciclo" : "2 estímulos/ciclo"}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="min-h-[48px] px-3 py-2.5 rounded-[3px] border border-[var(--border-technical)] bg-[var(--bg-canvas)] text-xs text-[var(--text-secondary)] flex items-center">
                {config.routineType === "fullbody"
                  ? "Frecuencia automática según días seleccionados."
                  : "División Weider distribuida en los días elegidos."}
              </div>
            )}
          </div>

          {/* Cantidad de días (1 a 7) */}
          <div className="lg:col-span-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                <CalendarBlank size={15} weight="bold" aria-hidden="true" />
                Cantidad de días
              </span>
              <span className="font-mono-tech text-xs font-bold text-[var(--text-primary)]">
                {config.daysCount} {config.daysCount === 1 ? "DÍA" : "DÍAS"}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Cantidad de días por semana">
              {DAY_OPTIONS.map((day) => {
                const active = config.daysCount === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDaysChange(day)}
                    aria-pressed={active}
                    aria-label={`${day} ${day === 1 ? "día" : "días"}`}
                    className={`min-h-[48px] rounded-[3px] border font-mono-tech text-sm font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                      active
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                        : "border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tiempo de rutina (1 a 60 minutos) */}
          <div className="lg:col-span-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <label
                htmlFor="routine-duration-range"
                className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                <Clock size={15} weight="bold" aria-hidden="true" />
                Tiempo (1–60 min)
              </label>
              <div className="inline-flex items-center gap-1">
                <input
                  id="routine-duration-number"
                  type="number"
                  min={1}
                  max={60}
                  value={config.durationMinutes}
                  onChange={(e) => handleDurationChange(Number(e.target.value))}
                  aria-label="Minutos de rutina"
                  className="w-16 min-h-[34px] px-2 py-1 rounded-[2px] border border-[var(--border-technical)] bg-[var(--bg-canvas)] font-mono-tech text-sm font-bold text-right text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
                />
                <span className="font-mono-tech text-xs font-bold text-[var(--text-secondary)]">
                  MIN
                </span>
              </div>
            </div>

            <input
              id="routine-duration-range"
              type="range"
              min={1}
              max={60}
              value={config.durationMinutes}
              onChange={(e) => handleDurationChange(Number(e.target.value))}
              className="w-full h-2 accent-[var(--accent-primary)] cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5 mt-2">
              {DURATION_PRESETS.map((preset) => {
                const active = config.durationMinutes === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleDurationChange(preset)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-[2px] border font-mono-tech text-[11px] font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] ${
                      active
                        ? "border-[var(--border-strong)] bg-[var(--text-primary)] text-[var(--bg-surface)]"
                        : "border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {preset}m
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
