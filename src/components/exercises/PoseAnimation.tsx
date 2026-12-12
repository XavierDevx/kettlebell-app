"use client";

import { useEffect, useRef, useState } from "react";
import type { Pose } from "@/lib/pose-figure/geometry";
import { animationProgress, lerpPose } from "@/lib/pose-figure/interpolate";
import { PoseFigure } from "./PoseFigure";

interface PoseAnimationProps {
  frames: readonly [Pose, Pose];
  label: string;
}

/**
 * Anima la figura entre la posición inicial y la final (ida y vuelta, en bucle).
 * Solo avanza mientras es visible en pantalla para no gastar CPU con 36 tarjetas.
 */
export function PoseAnimation({ frames, label }: PoseAnimationProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const wrapperRef = useRef<HTMLDivElement>(null);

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
      setProgress(animationProgress(now - start));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [visible]);

  return (
    <div ref={wrapperRef}>
      <PoseFigure pose={lerpPose(frames[0], frames[1], progress)} label={label} />
    </div>
  );
}
