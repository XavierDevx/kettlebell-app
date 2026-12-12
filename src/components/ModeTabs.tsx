"use client";

import type { KeyboardEvent } from "react";
import type { AppMode } from "@/lib/use-hash-mode";

interface ModeTabsProps {
  mode: AppMode;
  onChange: (mode: AppMode) => void;
}

const TABS: readonly { mode: AppMode; label: string }[] = [
  { mode: "planificador", label: "Planificador" },
  { mode: "ejercicios", label: "Ejercicios" },
];

export function ModeTabs({ mode, onChange }: ModeTabsProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = TABS.find((tab) => tab.mode !== mode)!.mode;
    onChange(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Modo de la aplicación"
      className="grid grid-cols-2 md:inline-grid border border-[var(--border-technical)] rounded-[3px] overflow-hidden bg-[var(--bg-canvas)]"
    >
      {TABS.map((tab) => {
        const active = tab.mode === mode;
        return (
          <button
            key={tab.mode}
            id={`tab-${tab.mode}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`panel-${tab.mode}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.mode)}
            onKeyDown={handleKeyDown}
            className={`min-h-[44px] px-5 font-mono-tech text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
              active
                ? "bg-[var(--accent-primary)] text-white"
                : "text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
