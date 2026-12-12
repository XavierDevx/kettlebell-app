import { FLOOR_Y, computeSkeleton } from "@/lib/pose-figure/geometry";
import type { Pose, Vec } from "@/lib/pose-figure/geometry";

interface PoseFigureProps {
  pose: Pose;
  label: string;
}

const line = (a: Vec, b: Vec) => ({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] });

/** Figura de palitos en SVG; usa los colores del tema para verse bien en claro y oscuro. */
export function PoseFigure({ pose, label }: PoseFigureProps) {
  const sk = computeSkeleton(pose);
  const far = sk.far;

  return (
    <svg
      viewBox="0 -10 200 140"
      role="img"
      aria-label={label}
      className="block w-full max-w-xl mx-auto aspect-[3/2] rounded-[2px] border border-[var(--border-technical)] bg-[var(--bg-surface)]"
    >
      <line x1="8" y1={FLOOR_Y} x2="192" y2={FLOOR_Y} stroke="var(--border-strong)" strokeWidth="1.5" />
      {pose.bench && (
        <rect
          x={pose.bench.x}
          y={FLOOR_Y - pose.bench.height}
          width={pose.bench.width}
          height={pose.bench.height}
          fill="var(--border-technical)"
          stroke="var(--border-strong)"
          strokeWidth="1"
        />
      )}

      <g
        stroke="var(--text-secondary)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity="0.75"
      >
        {far?.knee && far.ankle && (
          <polyline points={`${sk.hip} ${far.knee} ${far.ankle} ${far.toe ?? far.ankle}`} />
        )}
        {far?.elbow && far.wrist && (
          <polyline points={`${sk.shoulder} ${far.elbow} ${far.wrist}`} />
        )}
      </g>

      <g
        stroke="var(--text-primary)"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <line {...line(sk.hip, sk.shoulder)} strokeWidth="5" />
        <polyline
          points={`${sk.hip} ${sk.nearKnee} ${sk.nearAnkle} ${sk.nearToe}`}
          strokeWidth="3.4"
        />
        <polyline
          points={`${sk.shoulder} ${sk.nearElbow} ${sk.nearWrist}`}
          strokeWidth="3.4"
        />
        <circle cx={sk.head[0]} cy={sk.head[1]} r="7" fill="var(--bg-surface)" strokeWidth="3" />
      </g>

      {sk.bells.map((bell, index) => (
        <g key={index}>
          <line {...line(bell.hand, bell.center)} stroke="var(--text-primary)" strokeWidth="2.5" strokeLinecap="round" />
          <circle
            cx={bell.center[0]}
            cy={bell.center[1]}
            r="6.5"
            fill="var(--accent-primary)"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
          />
        </g>
      ))}
    </svg>
  );
}
