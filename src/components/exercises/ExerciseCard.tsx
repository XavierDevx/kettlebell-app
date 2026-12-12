"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { MUSCLE_DEFINITIONS } from "@/domain/muscle-relations";
import type { KettlebellExercise } from "@/domain/types";
import { getVideoUrl } from "@/lib/exercise-media";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { PHASE_WEIGHTS, POSE_DRAWINGS } from "@/lib/pose-figure/poses";
import { PoseAnimation } from "./PoseAnimation";
import { PoseFigure } from "./PoseFigure";

interface ExerciseCardProps {
  exercise: KettlebellExercise;
  /** Etiqueta opcional a la derecha del título (p. ej. "Primario" / "Relacionado"). */
  badge?: ReactNode;
  /** Animar la figura de entrada; cada tarjeta puede cambiarlo con su propio botón. */
  animateByDefault?: boolean;
}

const MEDIA_BUTTON_CLASS =
  "min-h-[44px] px-3 rounded-[2px] border border-[var(--border-technical)] bg-[var(--bg-surface)] font-mono-tech text-[11px] font-bold uppercase text-[var(--text-primary)] cursor-pointer hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]";

function ExerciseMedia({
  exercise,
  animateByDefault,
}: {
  exercise: KettlebellExercise;
  animateByDefault: boolean;
}) {
  const drawing = POSE_DRAWINGS[exercise.id];
  const [frame, setFrame] = useState(0);
  // null = sigue el valor global; true/false = decisión propia de esta tarjeta.
  const [override, setOverride] = useState<boolean | null>(null);
  // Con "reducir movimiento" el interruptor global no arranca nada solo;
  // el botón de cada tarjeta sigue siendo una decisión explícita del usuario.
  const reducedMotion = useReducedMotion();
  const playing = override ?? (animateByDefault && !reducedMotion);
  const total = drawing?.length ?? 2;
  const isEnd = frame === total - 1;
  const nextLabel =
    total === 2
      ? isEnd
        ? "Ver posición inicial"
        : "Ver posición final"
      : `Siguiente fase (${frame + 1}/${total})`;

  return (
    <div className="mt-3 space-y-2">
      {drawing ? (
        <div>
          {playing ? (
            <PoseAnimation
              frames={drawing}
              weights={PHASE_WEIGHTS[exercise.id]}
              label={`${exercise.name} — animación entre la posición inicial y la final (dibujo esquemático)`}
            />
          ) : (
            <PoseFigure
              pose={drawing[frame]!}
              label={`${exercise.name} — ${total === 2 ? `posición ${isEnd ? "final" : "inicial"}` : `fase ${frame + 1} de ${total}`} (dibujo esquemático)`}
            />
          )}
          <p className="font-mono-tech text-[10px] text-[var(--text-secondary)] mt-1">
            Dibujo esquemático
          </p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={playing}
              onClick={() => setOverride(!playing)}
              className={`${MEDIA_BUTTON_CLASS} inline-flex items-center gap-1.5`}
            >
              {playing ? (
                <Pause size={14} weight="fill" aria-hidden="true" />
              ) : (
                <Play size={14} weight="fill" aria-hidden="true" />
              )}
              {playing ? "Pausar animación" : "Animar"}
            </button>
            {!playing && (
              <button
                type="button"
                onClick={() => setFrame(isEnd ? 0 : frame + 1)}
                className={MEDIA_BUTTON_CLASS}
              >
                {nextLabel}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="px-3 py-4 rounded-[2px] border border-dashed border-[var(--border-technical)] text-xs text-[var(--text-secondary)]">
          Sin ilustración — consulta el vídeo de técnica.
        </div>
      )}

      <a
        href={getVideoUrl(exercise)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-[2px] border border-[var(--accent-primary)] text-[var(--accent-primary)] font-mono-tech text-[11px] font-bold uppercase hover:bg-[var(--accent-primary)] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
      >
        <Play size={14} weight="fill" aria-hidden="true" />
        Ver técnica en YouTube
        <span className="sr-only"> (se abre en una pestaña nueva)</span>
      </a>
    </div>
  );
}

export function ExerciseCard({
  exercise,
  badge,
  animateByDefault = false,
}: ExerciseCardProps) {
  return (
    <article className="border border-[var(--border-technical)] bg-[var(--bg-canvas)] rounded-[2px] p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="font-bold text-sm sm:text-base text-[var(--text-primary)]">
            {exercise.name}
          </h4>
          <p className="font-mono-tech text-[11px] text-[var(--text-secondary)] mt-0.5">
            {exercise.pattern} · {exercise.level} · {exercise.equipmentNote}
          </p>
        </div>
        {badge}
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

      <ExerciseMedia exercise={exercise} animateByDefault={animateByDefault} />
    </article>
  );
}
