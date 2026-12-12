"use client";

import { useEffect, useRef, useState } from "react";
import type { Pose } from "@/lib/pose-figure/geometry";
import { animationPeriod, animationProgress, lerpSequence } from "@/lib/pose-figure/interpolate";
import { PoseFigure } from "./PoseFigure";

interface PoseAnimationProps {
  frames: readonly Pose[];
  label: string;
  /** Duración relativa de cada tramo entre poses (ver `PHASE_WEIGHTS`). */
  weights?: readonly number[];
}

/**
 * Anima la figura entre la posición inicial y la final (ida y vuelta, en bucle).
 * Solo avanza mientras es visible en pantalla para no gastar CPU con 36 tarjetas.
 */
export function PoseAnimation({ frames, label, weights }: PoseAnimationProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const period = animationPeriod(frames.length);

  useEffect(() => {
    const element = wrapperRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry?.isIntersecting ?? true)
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let frameId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setProgress(animationProgress(now - start, period));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [visible, period]);

  return (
    <div ref={wrapperRef}>
      <PoseFigure pose={lerpSequence(frames, progress, weights)} label={label} />
    </div>
  );
}
