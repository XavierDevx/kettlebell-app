"use client";

import { useMemo, useState } from "react";
import { KETTLEBELL_EXERCISES } from "@/domain/kettlebell-exercises";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ExerciseCard } from "./ExerciseCard";

const ALL = "todos";

function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

const PATTERNS = [...new Set(KETTLEBELL_EXERCISES.map((e) => e.pattern))].sort();
const LEVELS = ["Principiante", "Intermedio", "Avanzado"] as const;

const FIELD_CLASS =
  "w-full min-h-[44px] px-3 rounded-[3px] border border-[var(--border-technical)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]";
const LABEL_CLASS =
  "block font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5";

export function ExerciseCatalog() {
  const [query, setQuery] = useState("");
  const [pattern, setPattern] = useState(ALL);
  const [level, setLevel] = useState(ALL);
  const [animateAll, setAnimateAll] = useState(false);
  const reducedMotion = useReducedMotion();

  const results = useMemo(() => {
    const needle = normalize(query);
    return KETTLEBELL_EXERCISES.filter(
      (e) =>
        (pattern === ALL || e.pattern === pattern) &&
        (level === ALL || e.level === level) &&
        (needle === "" || normalize(e.name).includes(needle))
    );
  }, [query, pattern, level]);

  return (
    <section
      aria-labelledby="catalog-heading"
      className="border border-[var(--border-technical)] bg-[var(--bg-surface)] rounded-[3px] p-4 sm:p-6"
    >
      <p className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
        02 // Catálogo
      </p>
      <h2
        id="catalog-heading"
        className="text-xl sm:text-2xl font-black text-[var(--text-primary)] mt-1"
      >
        Catálogo Completo de Ejercicios
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
        <div>
          <label htmlFor="catalog-search" className={LABEL_CLASS}>
            Buscar ejercicio
          </label>
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ej. goblet, press, swing…"
            className={FIELD_CLASS}
          />
        </div>
        <div>
          <label htmlFor="catalog-pattern" className={LABEL_CLASS}>
            Patrón
          </label>
          <select
            id="catalog-pattern"
            value={pattern}
            onChange={(event) => setPattern(event.target.value)}
            className={FIELD_CLASS}
          >
            <option value={ALL}>Todos</option>
            {PATTERNS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="catalog-level" className={LABEL_CLASS}>
            Nivel
          </label>
          <select
            id="catalog-level"
            value={level}
            onChange={(event) => setLevel(event.target.value)}
            className={FIELD_CLASS}
          >
            <option value={ALL}>Todos</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className={LABEL_CLASS}>Movimiento</span>
          <button
            type="button"
            aria-pressed={animateAll}
            onClick={() => setAnimateAll((value) => !value)}
            className={`w-full min-h-[44px] px-3 rounded-[3px] border font-mono-tech text-xs font-bold uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
              animateAll
                ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                : "border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            }`}
          >
            {animateAll ? "Animación: ON" : "Animación: OFF"}
          </button>
          {reducedMotion && (
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              Tu sistema pide reducir el movimiento: las figuras no se animan solas.
              Usa «Animar» en cada tarjeta para verlas.
            </p>
          )}
        </div>
      </div>

      <p
        role="status"
        className="font-mono-tech text-[11px] text-[var(--text-secondary)] mt-3"
      >
        {results.length} {results.length === 1 ? "ejercicio" : "ejercicios"}
      </p>

      {results.length === 0 ? (
        <p className="mt-4 px-3 py-6 text-center text-sm text-[var(--text-secondary)] border border-dashed border-[var(--border-technical)] rounded-[2px]">
          Ningún ejercicio coincide con los filtros.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {results.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              animateByDefault={animateAll}
            />
          ))}
        </div>
      )}
    </section>
  );
}
