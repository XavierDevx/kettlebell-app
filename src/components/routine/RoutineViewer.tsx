"use client";

import { useState, type KeyboardEvent } from "react";
import {
  FilePdf,
  MicrosoftExcelLogo,
  Info,
  Timer,
  CheckCircle,
  WarningCircle,
} from "@phosphor-icons/react";
import { getMuscleDefinition } from "@/domain/muscle-relations";
import type { DayWorkout, WeeklyRoutine } from "@/domain/types";

interface RoutineViewerProps {
  routine: WeeklyRoutine;
}

type ExportStatus =
  | { state: "idle" }
  | { state: "exporting"; format: "pdf" | "excel" }
  | { state: "success"; message: string }
  | { state: "error"; message: string };

const BLOCK_BADGE_LABELS = {
  warmup: "CALENTAMIENTO",
  strength: "FUERZA",
  accessory: "ACCESORIO",
  conditioning: "METABÓLICO",
  cooldown: "CONTROL",
} as const;

function DayCard({ day }: { day: DayWorkout }) {
  return (
    <article className="border border-[var(--border-technical)] bg-[var(--bg-surface)] rounded-[3px] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--border-technical)]">
        <div>
          <span className="inline-block font-mono-tech text-[11px] font-bold uppercase px-2 py-0.5 rounded-[2px] bg-[var(--accent-solid)] text-white">
            {day.label}
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)] mt-1.5">
            {day.focusTitle}
          </h3>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border border-[var(--border-technical)] bg-[var(--bg-canvas)] font-mono-tech text-xs font-bold text-[var(--text-primary)]">
          <Timer size={15} weight="bold" aria-hidden="true" className="text-[var(--accent-primary)]" />
          {day.totalMinutes} MIN
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-3">
        {day.targetMuscles.map((muscleId) => (
          <span
            key={muscleId}
            className="font-mono-tech text-[11px] font-medium px-2 py-0.5 rounded-[2px] border border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
          >
            {getMuscleDefinition(muscleId).name}
          </span>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        {day.blocks.map((block) => (
          <div
            key={block.id}
            className="border border-[var(--border-technical)] rounded-[2px] bg-[var(--bg-canvas)] p-3 sm:p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono-tech text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[2px] bg-[var(--text-primary)] text-[var(--bg-surface)]">
                  {BLOCK_BADGE_LABELS[block.blockType]}
                </span>
                <h4 className="font-bold text-sm text-[var(--text-primary)]">
                  {block.title}
                </h4>
              </div>
              <span className="font-mono-tech text-xs font-bold text-[var(--text-secondary)]">
                {block.allocatedMinutes} min
              </span>
            </div>

            {block.protocol && (
              <p className="font-mono-tech text-xs font-bold text-[var(--accent-primary)] -mt-1 mb-3">
                {block.protocol.summary}
              </p>
            )}

            <ul className="space-y-2.5">
              {block.exercises.map((item) => (
                <li
                  key={item.exercise.id}
                  className="border border-[var(--border-technical)] bg-[var(--bg-surface)] rounded-[2px] p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm text-[var(--text-primary)]">
                        {item.exercise.name}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {item.exercise.pattern} · {item.exercise.equipmentNote}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 font-mono-tech text-xs font-bold">
                      <span className="px-2 py-1 rounded-[2px] bg-[var(--bg-canvas)] border border-[var(--border-technical)] text-[var(--text-primary)]">
                        {item.sets} × {item.repsOrTime}
                      </span>
                      <span className="px-2 py-1 rounded-[2px] bg-[var(--bg-canvas)] border border-[var(--border-technical)] text-[var(--text-secondary)]">
                        Desc. {item.restSeconds}s
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-2 pt-2 border-t border-[var(--border-technical)]">
                    <strong className="text-[var(--text-primary)]">
                      {item.intensityCue}:
                    </strong>{" "}
                    {item.exercise.cues[0]}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}

export function RoutineViewer({ routine }: RoutineViewerProps) {
  const [selectedDay, setSelectedDay] = useState<number | "all">(1);
  const [exportStatus, setExportStatus] = useState<ExportStatus>({
    state: "idle",
  });

  const activeDayNumber =
    selectedDay === "all"
      ? "all"
      : selectedDay <= routine.days.length
        ? selectedDay
        : 1;

  const tabKeys: (number | "all")[] = [
    ...routine.days.map((d) => d.dayNumber),
    ...(routine.days.length > 1 ? (["all"] as const) : []),
  ];
  const tabId = (key: number | "all") => `day-tab-${key}`;

  // Teclado del patrón WAI-ARIA de pestañas: flechas, Inicio y Fin (activación automática).
  const handleTabsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = tabKeys.indexOf(activeDayNumber);
    let next = -1;
    if (event.key === "ArrowRight") next = (index + 1) % tabKeys.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabKeys.length) % tabKeys.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabKeys.length - 1;
    if (next < 0) return;
    event.preventDefault();
    const key = tabKeys[next]!;
    setSelectedDay(key);
    document.getElementById(tabId(key))?.focus();
  };

  const visibleDays =
    activeDayNumber === "all"
      ? routine.days
      : routine.days.filter((d) => d.dayNumber === activeDayNumber);

  // jsPDF y la librería de Excel pesan ~100 KB: se descargan al exportar, no al abrir la página.
  const handleExportPdf = async () => {
    setExportStatus({ state: "exporting", format: "pdf" });
    try {
      const { downloadRoutinePdf } = await import("@/lib/export-pdf");
      const filename = downloadRoutinePdf(routine);
      setExportStatus({
        state: "success",
        message: `PDF descargado: ${filename}`,
      });
    } catch {
      setExportStatus({
        state: "error",
        message: "No se pudo generar el PDF. Inténtalo nuevamente.",
      });
    }
  };

  const handleExportExcel = async () => {
    setExportStatus({ state: "exporting", format: "excel" });
    try {
      const { downloadRoutineExcel } = await import("@/lib/export-excel");
      const filename = await downloadRoutineExcel(routine);
      setExportStatus({
        state: "success",
        message: `Excel descargado: ${filename}`,
      });
    } catch {
      setExportStatus({
        state: "error",
        message: "No se pudo generar el archivo Excel. Inténtalo nuevamente.",
      });
    }
  };

  return (
    <section
      aria-labelledby="routine-output-heading"
      className="border border-[var(--border-technical)] bg-[var(--bg-surface)] rounded-[3px] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-technical)]">
        <div>
          <p className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            {routine.routineLabel} · {routine.frequencyLabel}
          </p>
          <h2
            id="routine-output-heading"
            className="text-xl sm:text-2xl font-black text-[var(--text-primary)] mt-1"
          >
            Rutina Generada ({routine.config.daysCount}{" "}
            {routine.config.daysCount === 1 ? "Día" : "Días"} ×{" "}
            {routine.config.durationMinutes} Min)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleExportPdf()}
            disabled={exportStatus.state === "exporting"}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[3px] bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-white font-mono-tech text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
          >
            <FilePdf size={18} weight="bold" aria-hidden="true" />
            Exportar PDF
          </button>

          <button
            type="button"
            onClick={() => void handleExportExcel()}
            disabled={exportStatus.state === "exporting"}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[3px] border border-[var(--border-strong)] bg-[var(--text-primary)] text-[var(--bg-surface)] hover:opacity-90 font-mono-tech text-xs font-bold uppercase tracking-wider transition-opacity cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
          >
            <MicrosoftExcelLogo size={18} weight="bold" aria-hidden="true" />
            Exportar Excel
          </button>
        </div>
      </div>

      {exportStatus.state === "success" && (
        <div
          role="status"
          className="mt-3 flex items-center gap-2 px-3 py-2 rounded-[2px] border border-emerald-600/40 bg-emerald-500/10 text-xs font-medium text-[var(--text-primary)]"
        >
          <CheckCircle size={16} weight="bold" className="text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{exportStatus.message}</span>
        </div>
      )}

      {exportStatus.state === "error" && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 px-3 py-2 rounded-[2px] border border-[var(--accent-primary)] bg-[var(--accent-secondary-muscle)] text-xs font-medium text-[var(--text-primary)]"
        >
          <WarningCircle size={16} weight="bold" className="text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
          <span>{exportStatus.message}</span>
        </div>
      )}

      {routine.adaptationNote && (
        <div className="mt-4 flex items-start gap-2.5 px-3.5 py-2.5 rounded-[2px] border border-[var(--border-technical)] bg-[var(--bg-canvas)] text-xs text-[var(--text-secondary)]">
          <Info size={16} weight="bold" aria-hidden="true" className="text-[var(--accent-primary)] shrink-0 mt-0.5" />
          <span>{routine.adaptationNote}</span>
        </div>
      )}

      {/* Pestañas por día */}
      <div
        className="flex flex-wrap gap-1.5 mt-4 pb-4 border-b border-[var(--border-technical)]"
        role="tablist"
        aria-label="Días de la rutina"
        onKeyDown={handleTabsKeyDown}
      >
        {routine.days.map((day) => {
          const isActive = activeDayNumber === day.dayNumber;
          return (
            <button
              key={day.dayNumber}
              id={tabId(day.dayNumber)}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="day-panel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setSelectedDay(day.dayNumber)}
              className={`min-h-[40px] px-3 py-1.5 rounded-[2px] border font-mono-tech text-xs font-bold uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                isActive
                  ? "border-[var(--accent-primary)] bg-[var(--accent-solid)] text-white"
                  : "border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              }`}
            >
              {day.label}
            </button>
          );
        })}

        {routine.days.length > 1 && (
          <button
            id={tabId("all")}
            type="button"
            role="tab"
            aria-selected={activeDayNumber === "all"}
            aria-controls="day-panel"
            tabIndex={activeDayNumber === "all" ? 0 : -1}
            onClick={() => setSelectedDay("all")}
            className={`min-h-[40px] px-3 py-1.5 rounded-[2px] border font-mono-tech text-xs font-bold uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
              activeDayNumber === "all"
                ? "border-[var(--border-strong)] bg-[var(--text-primary)] text-[var(--bg-surface)]"
                : "border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Semana completa
          </button>
        )}
      </div>

      <div
        id="day-panel"
        role="tabpanel"
        aria-labelledby={tabId(activeDayNumber)}
        className="mt-4 space-y-4"
      >
        {visibleDays.map((day) => (
          <DayCard key={day.dayNumber} day={day} />
        ))}
      </div>
    </section>
  );
}
