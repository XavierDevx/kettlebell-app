"use client";

import { Crosshair, LinkSimple, Trash } from "@phosphor-icons/react";
import { KETTLEBELL_EXERCISES } from "@/domain/kettlebell-exercises";
import {
  MUSCLE_DEFINITIONS,
  MUSCLE_LIST,
  filterExercisesByMuscles,
  getRelatedMuscleSet,
} from "@/domain/muscle-relations";
import type { MuscleId } from "@/domain/types";
import { BodyMapSvg } from "./BodyMapSvg";

export interface MuscleExplorerSectionProps {
  selectedMuscles: readonly MuscleId[];
  hoveredMuscle: MuscleId | null;
  includeRelated: boolean;
  multiSelect: boolean;
  onHoverMuscle: (muscle: MuscleId | null) => void;
  onSelectMuscle: (muscle: MuscleId) => void;
  onScrubMuscle: (muscle: MuscleId) => void;
  onToggleIncludeRelated: () => void;
  onToggleMultiSelect: () => void;
  onClearSelection: () => void;
}

const MATCH_BADGE_MAP = {
  primary: {
    label: "Músculo principal",
    className: "bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]",
  },
  secondary: {
    label: "Sinergista directo",
    className:
      "bg-[var(--accent-secondary-muscle)] text-[var(--text-primary)] border-[var(--accent-primary)]",
  },
  related: {
    label: "Grupo relacionado",
    className:
      "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-technical)]",
  },
} as const;

export function MuscleExplorerSection({
  selectedMuscles,
  hoveredMuscle,
  includeRelated,
  multiSelect,
  onHoverMuscle,
  onSelectMuscle,
  onScrubMuscle,
  onToggleIncludeRelated,
  onToggleMultiSelect,
  onClearSelection,
}: MuscleExplorerSectionProps) {
  const effectiveSelected: readonly MuscleId[] =
    selectedMuscles.length > 0 ? selectedMuscles : ["glutes"];

  const relatedSet = getRelatedMuscleSet(effectiveSelected);
  const matches = filterExercisesByMuscles(
    KETTLEBELL_EXERCISES,
    effectiveSelected,
    includeRelated
  );

  const activePreviewMuscle = hoveredMuscle ?? effectiveSelected[0]!;
  const previewDefinition = MUSCLE_DEFINITIONS[activePreviewMuscle];

  return (
    <section
      id="mapa-muscular"
      aria-labelledby="body-map-heading"
      className="border border-[var(--border-technical)] bg-[var(--bg-surface)] rounded-[3px] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border-technical)]">
        <div>
          <p className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            02 // Anatomía Interactiva
          </p>
          <h2
            id="body-map-heading"
            className="text-xl sm:text-2xl font-black text-[var(--text-primary)] mt-1"
          >
            Mapa Corporal y Ejercicios Kettlebell
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Haz clic, pasa el cursor o desliza el dedo sobre el cuerpo para
            revisar ejercicios de cada músculo y sus grupos relacionados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleMultiSelect}
            aria-pressed={multiSelect}
            className={`min-h-[40px] px-3 py-1.5 rounded-[2px] border font-mono-tech text-xs font-bold uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
              multiSelect
                ? "border-[var(--border-strong)] bg-[var(--text-primary)] text-[var(--bg-surface)]"
                : "border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
            }`}
          >
            {multiSelect ? "Multi-selección: ON" : "Multi-selección: OFF"}
          </button>

          <button
            type="button"
            onClick={onToggleIncludeRelated}
            aria-pressed={includeRelated}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-[2px] border font-mono-tech text-xs font-bold uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
              includeRelated
                ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                : "border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
            }`}
          >
            <LinkSimple size={15} weight="bold" aria-hidden="true" />
            Incluir relacionados
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda: SVG + chips accesibles */}
        <div className="xl:col-span-6 space-y-4">
          <BodyMapSvg
            selectedMuscles={effectiveSelected}
            relatedMuscles={relatedSet}
            hoveredMuscle={hoveredMuscle}
            onHoverMuscle={onHoverMuscle}
            onSelectMuscle={onSelectMuscle}
            onScrubMuscle={onScrubMuscle}
          />

          {/* Selector táctil/teclado de respaldo para todos los grupos */}
          <div className="border border-[var(--border-technical)] bg-[var(--bg-canvas)] rounded-[2px] p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Selección directa por grupo muscular
              </span>
              {selectedMuscles.length > 1 && (
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold uppercase text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  <Trash size={13} weight="bold" aria-hidden="true" />
                  Restablecer
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MUSCLE_LIST.map((muscle) => {
                const isSelected = effectiveSelected.includes(muscle.id);
                const isRelated = relatedSet.has(muscle.id);
                return (
                  <button
                    key={muscle.id}
                    type="button"
                    onClick={() => onSelectMuscle(muscle.id)}
                    onMouseEnter={() => onHoverMuscle(muscle.id)}
                    onMouseLeave={() => onHoverMuscle(null)}
                    aria-pressed={isSelected}
                    className={`min-h-[34px] px-2.5 py-1 rounded-[2px] border font-mono-tech text-[11px] font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                      isSelected
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                        : isRelated
                          ? "border-[var(--accent-primary)] bg-[var(--accent-secondary-muscle)] text-[var(--text-primary)]"
                          : "border-[var(--border-technical)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {muscle.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Columna derecha: Ficha anatómica y ejercicios filtrados */}
        <div className="xl:col-span-6 space-y-4">
          {/* Inspector en vivo (hover o seleccionado) */}
          <div className="border border-[var(--border-strong)] bg-[var(--bg-canvas)] rounded-[2px] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                <Crosshair size={15} weight="bold" aria-hidden="true" />
                {hoveredMuscle ? "Vista previa en foco" : "Grupo muscular activo"}
              </div>
              <span className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                {matches.length} {matches.length === 1 ? "ejercicio" : "ejercicios"}
              </span>
            </div>

            <h3 className="font-display text-xl font-black uppercase text-[var(--text-primary)] mt-1">
              {previewDefinition.name}
            </h3>
            <p className="font-mono-tech text-xs text-[var(--text-secondary)]">
              {previewDefinition.anatomicalName}
            </p>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2">
              {previewDefinition.biomechanicsNote}
            </p>

            {/* Músculos relacionados interactivos */}
            <div className="mt-3 pt-3 border-t border-[var(--border-technical)]">
              <p className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                Músculos relacionados (clic para agregar o explorar)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {previewDefinition.relatedMuscles.map((relId) => {
                  const relDef = MUSCLE_DEFINITIONS[relId];
                  const isAlreadySelected = effectiveSelected.includes(relId);
                  return (
                    <button
                      key={relId}
                      type="button"
                      onClick={() => onSelectMuscle(relId)}
                      className={`min-h-[32px] px-2.5 py-1 rounded-[2px] border font-mono-tech text-[11px] font-bold transition-colors cursor-pointer ${
                        isAlreadySelected
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                          : "border-[var(--accent-primary)] bg-[var(--accent-secondary-muscle)] text-[var(--text-primary)] hover:bg-[var(--accent-primary)] hover:text-white"
                      }`}
                    >
                      + {relDef.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Lista de ejercicios filtrados */}
          <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
            {matches.map(({ exercise, matchKind }) => {
              const badge = MATCH_BADGE_MAP[matchKind];
              return (
                <article
                  key={exercise.id}
                  className="border border-[var(--border-technical)] bg-[var(--bg-canvas)] rounded-[2px] p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm sm:text-base text-[var(--text-primary)]">
                        {exercise.name}
                      </h4>
                      <p className="font-mono-tech text-[11px] text-[var(--text-secondary)] mt-0.5">
                        {exercise.pattern} · {exercise.level} ·{" "}
                        {exercise.equipmentNote}
                      </p>
                    </div>
                    <span
                      className={`font-mono-tech text-[10px] font-bold uppercase px-2 py-0.5 rounded-[2px] border ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {exercise.primaryMuscles.map((m) => (
                      <span
                        key={m}
                        className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] bg-[var(--bg-surface)] border border-[var(--border-technical)] text-[var(--text-primary)]"
                      >
                        {MUSCLE_DEFINITIONS[m].name}
                      </span>
                    ))}
                    {exercise.secondaryMuscles.map((m) => (
                      <span
                        key={m}
                        className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded-[2px] bg-[var(--bg-surface)] border border-[var(--border-technical)] text-[var(--text-secondary)]"
                      >
                        +{MUSCLE_DEFINITIONS[m].name}
                      </span>
                    ))}
                  </div>

                  <ul className="mt-2.5 space-y-1 text-xs text-[var(--text-secondary)] list-disc list-inside">
                    {exercise.cues.map((cue) => (
                      <li key={cue}>{cue}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
