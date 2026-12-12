"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Play } from "@phosphor-icons/react";
import { MUSCLE_DEFINITIONS } from "@/domain/muscle-relations";
import type { KettlebellExercise } from "@/domain/types";
import { getIllustrationFrames, getVideoUrl } from "@/lib/exercise-media";
import { POSE_DRAWINGS } from "@/lib/pose-figure/poses";
import { PoseFigure } from "./PoseFigure";

interface ExerciseCardProps {
  exercise: KettlebellExercise;
  /** Etiqueta opcional a la derecha del título (p. ej. "Primario" / "Relacionado"). */
  badge?: ReactNode;
}

function ExerciseMedia({ exercise }: { exercise: KettlebellExercise }) {
  const photos = getIllustrationFrames(exercise);
  const drawing = POSE_DRAWINGS[exercise.id];
  const [frame, setFrame] = useState<0 | 1>(0);
  const isEnd = frame === 1;
  const position = isEnd ? "final" : "inicial";
  const hasVisual = photos.length === 2 || drawing !== undefined;

  return (
    <div className="mt-3 space-y-2">
      {hasVisual ? (
        <div>
          {photos.length === 2 ? (
            // eslint-disable-next-line @next/next/no-img-element -- exportación estática, imagen ya optimizada
            <img
              src={photos[frame]}
              alt={`${exercise.name} — posición ${position}`}
              loading="lazy"
              decoding="async"
              className="w-full aspect-[3/2] object-cover rounded-[2px] border border-[var(--border-technical)] bg-[var(--bg-surface)]"
            />
          ) : (
            <>
              <PoseFigure
                pose={drawing![frame]}
                label={`${exercise.name} — posición ${position} (dibujo esquemático)`}
              />
              <p className="font-mono-tech text-[10px] text-[var(--text-secondary)] mt-1">
                Dibujo esquemático
              </p>
            </>
          )}
          <button
            type="button"
            onClick={() => setFrame(isEnd ? 0 : 1)}
            className="mt-1.5 min-h-[44px] px-3 rounded-[2px] border border-[var(--border-technical)] bg-[var(--bg-surface)] font-mono-tech text-[11px] font-bold uppercase text-[var(--text-primary)] cursor-pointer hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
          >
            {isEnd ? "Ver posición inicial" : "Ver posición final"}
          </button>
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

export function ExerciseCard({ exercise, badge }: ExerciseCardProps) {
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

      <ExerciseMedia exercise={exercise} />
    </article>
  );
}
