"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { ROUTINE_CATALOG } from "@/domain/routine-catalog";
import { ROUTINE_TYPES } from "@/domain/types";
import type { RoutineFamily, RoutineType } from "@/domain/types";

interface RoutineTypeCarouselProps {
  value: RoutineType;
  onChange: (type: RoutineType) => void;
}

const FAMILY_LABELS: Record<RoutineFamily, string> = {
  division: "División",
  libre: "Libre",
  formato: "Formato",
};

const NAV_BUTTON_CLASS =
  "inline-flex items-center justify-center w-11 h-11 rounded-[3px] border border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors cursor-pointer hover:border-[var(--border-strong)] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]";

export function RoutineTypeCarousel({ value, onChange }: RoutineTypeCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 2);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [updateEdges]);

  // Mantiene visible la tarjeta seleccionada.
  useEffect(() => {
    cardRefs.current[value]?.scrollIntoView?.({
      block: "nearest",
      inline: "nearest",
    });
  }, [value]);

  const scrollPage = (direction: 1 | -1) => {
    const el = scrollerRef.current;
    el?.scrollBy?.({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = ROUTINE_TYPES[(index + step + ROUTINE_TYPES.length) % ROUTINE_TYPES.length]!;
    onChange(next);
    cardRefs.current[next]?.focus();
  };

  return (
    <div>
      <div className="flex items-center justify-end gap-2 mb-2">
        <button
          type="button"
          onClick={() => scrollPage(-1)}
          disabled={!canPrev}
          aria-label="Ver tipos anteriores"
          className={NAV_BUTTON_CLASS}
        >
          <CaretLeft size={18} weight="bold" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => scrollPage(1)}
          disabled={!canNext}
          aria-label="Ver más tipos"
          className={NAV_BUTTON_CLASS}
        >
          <CaretRight size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={scrollerRef}
        role="radiogroup"
        aria-label="Tipo de rutina"
        onScroll={updateEdges}
        className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2"
      >
        {ROUTINE_TYPES.map((type, index) => {
          const entry = ROUTINE_CATALOG[type];
          const isSelected = value === type;
          return (
            <button
              key={type}
              ref={(el) => {
                cardRefs.current[type] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onChange(type)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`snap-start shrink-0 basis-[72%] sm:basis-[calc(50%-5px)] lg:basis-[calc(25%-8px)] text-left min-h-[88px] p-3 rounded-[3px] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                isSelected
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                  : "border-[var(--border-technical)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono-tech text-[11px] font-bold uppercase tracking-wider ${
                    isSelected ? "text-white/90" : "text-[var(--accent-primary)]"
                  }`}
                >
                  {entry.code}
                </span>
                <span
                  className={`font-mono-tech text-[10px] font-bold uppercase ${
                    isSelected ? "text-white/80" : "text-[var(--text-secondary)]"
                  }`}
                >
                  {FAMILY_LABELS[entry.family]}
                </span>
              </span>
              <span className="block font-bold text-sm mt-0.5">{entry.label}</span>
              <span
                className={`block text-xs mt-0.5 ${
                  isSelected ? "text-white/85" : "text-[var(--text-secondary)]"
                }`}
              >
                {entry.hint}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
