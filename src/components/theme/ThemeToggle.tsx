"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "@phosphor-icons/react";
import { themeModeSchema } from "@/domain/schemas";
import type { ThemeMode } from "@/domain/types";

const STORAGE_KEY = "strngkb-theme";
const THEME_EVENT = "strngkb-theme-change";

function subscribeTheme(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getClientTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerTheme(): ThemeMode {
  return "light";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getClientTheme,
    getServerTheme
  );

  const toggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    const parsed = themeModeSchema.safeParse(next);
    if (!parsed.success) return;

    document.documentElement.classList.toggle("dark", parsed.data === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, parsed.data);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-[3px] border border-[var(--border-technical)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
    >
      {isDark ? (
        <Sun
          size={18}
          weight="bold"
          aria-hidden="true"
          className="text-[var(--accent-primary)]"
        />
      ) : (
        <Moon
          size={18}
          weight="bold"
          aria-hidden="true"
          className="text-[var(--text-primary)]"
        />
      )}
      <span className="font-mono-tech text-xs font-bold uppercase tracking-wider">
        {isDark ? "Claro" : "Oscuro"}
      </span>
    </button>
  );
}
