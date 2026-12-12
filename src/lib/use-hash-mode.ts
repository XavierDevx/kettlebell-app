"use client";

import { useCallback, useEffect, useState } from "react";

export type AppMode = "planificador" | "ejercicios";

/** Cualquier hash desconocido cae en el planificador. */
export function parseMode(hash: string): AppMode {
  return hash.replace(/^#\/?/, "") === "ejercicios" ? "ejercicios" : "planificador";
}

/**
 * Modo activo sincronizado con `location.hash`. El valor inicial es siempre
 * "planificador" (igual que el HTML exportado) y se corrige tras montar, para
 * evitar un desajuste de hidratación.
 */
export function useHashMode(): [AppMode, (mode: AppMode) => void] {
  const [mode, setModeState] = useState<AppMode>("planificador");

  useEffect(() => {
    const sync = () => setModeState(parseMode(window.location.hash));
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const setMode = useCallback((next: AppMode) => {
    if (window.location.hash !== `#${next}`) {
      window.location.hash = next;
    }
    setModeState(next);
    document.documentElement.scrollTop = 0;
  }, []);

  return [mode, setMode];
}
