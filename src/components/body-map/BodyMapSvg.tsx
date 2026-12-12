"use client";

import { useRef, useState } from "react";
import { MUSCLE_DEFINITIONS } from "@/domain/muscle-relations";
import { muscleIdSchema } from "@/domain/schemas";
import type { MuscleId } from "@/domain/types";

interface BodyMapSvgProps {
  selectedMuscles: readonly MuscleId[];
  relatedMuscles: ReadonlySet<MuscleId>;
  hoveredMuscle: MuscleId | null;
  onHoverMuscle: (muscle: MuscleId | null) => void;
  onSelectMuscle: (muscle: MuscleId) => void;
  onScrubMuscle: (muscle: MuscleId) => void;
}

type ViewFilter = "both" | "front" | "back";

export function BodyMapSvg({
  selectedMuscles,
  relatedMuscles,
  hoveredMuscle,
  onHoverMuscle,
  onSelectMuscle,
  onScrubMuscle,
}: BodyMapSvgProps) {
  const [mobileView, setMobileView] = useState<ViewFilter>("both");
  const isScrubbingRef = useRef(false);
  const lastScrubbedRef = useRef<MuscleId | null>(null);
  const suppressClickRef = useRef(false);

  const selectedSet = new Set(selectedMuscles);

  const getMuscleStateStyle = (muscleId: MuscleId) => {
    const isSelected = selectedSet.has(muscleId);
    const isRelated = relatedMuscles.has(muscleId);
    const isHovered = hoveredMuscle === muscleId;

    if (isSelected) {
      return {
        fill: "var(--accent-primary)",
        stroke: "var(--body-stroke)",
        strokeWidth: 1.8,
      };
    }
    if (isHovered) {
      return {
        fill: "var(--muscle-hover)",
        stroke: "var(--body-stroke)",
        strokeWidth: 1.8,
      };
    }
    if (isRelated) {
      return {
        fill: "var(--accent-secondary-muscle)",
        stroke: "var(--accent-primary)",
        strokeWidth: 1.4,
      };
    }
    return {
      fill: "var(--muscle-inactive)",
      stroke: "var(--body-stroke)",
      strokeWidth: 1.5,
    };
  };

  const resolveMuscleFromPoint = (
    clientX: number,
    clientY: number
  ): MuscleId | null => {
    if (typeof document === "undefined" || !document.elementFromPoint) {
      return null;
    }
    const element = document.elementFromPoint(clientX, clientY);
    const region = element?.closest("[data-muscle-id]");
    const rawId = region?.getAttribute("data-muscle-id");
    if (!rawId) return null;
    const parsed = muscleIdSchema.safeParse(rawId);
    return parsed.success ? parsed.data : null;
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    isScrubbingRef.current = true;
    suppressClickRef.current = false;
    const hit = resolveMuscleFromPoint(e.clientX, e.clientY);
    lastScrubbedRef.current = hit;
    if (hit) {
      onHoverMuscle(hit);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const hit = resolveMuscleFromPoint(e.clientX, e.clientY);
    onHoverMuscle(hit);

    if (isScrubbingRef.current && hit && hit !== lastScrubbedRef.current) {
      suppressClickRef.current = true;
      lastScrubbedRef.current = hit;
      onScrubMuscle(hit);
    }
  };

  const handlePointerEnd = () => {
    isScrubbingRef.current = false;
    lastScrubbedRef.current = null;
  };

  const handleRegionClick = (muscleId: MuscleId) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    onSelectMuscle(muscleId);
  };

  const handleRegionKeyDown = (
    e: React.KeyboardEvent<SVGGElement>,
    muscleId: MuscleId
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelectMuscle(muscleId);
    }
  };

  const renderMuscleRegion = (
    muscleId: MuscleId,
    children: React.ReactNode
  ) => {
    const def = MUSCLE_DEFINITIONS[muscleId];
    const isSelected = selectedSet.has(muscleId);
    const stateStyle = getMuscleStateStyle(muscleId);

    return (
      <g
        data-muscle-id={muscleId}
        role="button"
        tabIndex={0}
        aria-label={`${def.name} (${def.anatomicalName})`}
        aria-pressed={isSelected}
        onClick={() => handleRegionClick(muscleId)}
        onKeyDown={(e) => handleRegionKeyDown(e, muscleId)}
        onMouseEnter={() => onHoverMuscle(muscleId)}
        onMouseLeave={() => onHoverMuscle(null)}
        onFocus={() => onHoverMuscle(muscleId)}
        onBlur={() => onHoverMuscle(null)}
        className="cursor-pointer transition-colors duration-150 focus:outline-none"
        style={{
          fill: stateStyle.fill,
          stroke: stateStyle.stroke,
          strokeWidth: stateStyle.strokeWidth,
          strokeLinejoin: "round",
        }}
      >
        {children}
      </g>
    );
  };

  const showFront = mobileView === "both" || mobileView === "front";
  const showBack = mobileView === "both" || mobileView === "back";

  return (
    <div className="space-y-4">
      {/* Selector rápido de vista */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex border border-[var(--border-technical)] rounded-[2px] overflow-hidden"
          role="group"
          aria-label="Selector de vista anatómica"
        >
          {(
            [
              { id: "both", label: "Ambas vistas" },
              { id: "front", label: "Frontal" },
              { id: "back", label: "Posterior" },
            ] as const
          ).map((item) => {
            const active = mobileView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMobileView(item.id)}
                aria-pressed={active}
                className={`min-h-[36px] px-3 py-1 font-mono-tech text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--text-primary)] text-[var(--bg-surface)]"
                    : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Leyenda industrial */}
        <div className="flex flex-wrap items-center gap-3 font-mono-tech text-[11px] text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-[1px] border border-[var(--body-stroke)] inline-block"
              style={{ backgroundColor: "var(--accent-primary)" }}
              aria-hidden="true"
            />
            Primario
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-[1px] border border-[var(--accent-primary)] inline-block"
              style={{ backgroundColor: "var(--accent-secondary-muscle)" }}
              aria-hidden="true"
            />
            Relacionado
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-[1px] border border-[var(--body-stroke)] inline-block"
              style={{ backgroundColor: "var(--muscle-inactive)" }}
              aria-hidden="true"
            />
            Inactivo
          </span>
        </div>
      </div>

      {/* Lienzo SVG Dual */}
      <div
        className={`grid gap-4 ${
          mobileView === "both" ? "grid-cols-2" : "grid-cols-1 max-w-[280px] mx-auto"
        }`}
      >
        {showFront && (
          <div className="border border-[var(--border-technical)] bg-[var(--bg-canvas)] rounded-[2px] p-3">
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-center text-[var(--text-secondary)] mb-2">
              Vista Frontal
            </p>
            <svg
              viewBox="0 0 220 440"
              className="w-full max-w-[210px] mx-auto h-auto touch-none select-none"
              role="img"
              aria-label="Mapa muscular vista frontal"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onPointerLeave={() => {
                onHoverMuscle(null);
                handlePointerEnd();
              }}
            >
              {/* Cabeza, cuello y estructura base no interactiva */}
              <g
                fill="none"
                stroke="var(--body-stroke)"
                strokeWidth="1.5"
                strokeLinejoin="round"
              >
                <ellipse cx="110" cy="30" rx="17" ry="20" fill="var(--bg-surface)" />
                <path d="M 101 49 L 101 65 L 119 65 L 119 49" fill="var(--bg-surface)" />
                {/* Manos */}
                <path d="M 41 216 L 36 234 L 46 237 L 54 218 Z" fill="var(--bg-surface)" />
                <path d="M 179 216 L 184 234 L 174 237 L 166 218 Z" fill="var(--bg-surface)" />
                {/* Rodillas y Pies */}
                <path d="M 78 313 L 98 313 L 96 324 L 80 324 Z" fill="var(--bg-surface)" />
                <path d="M 122 313 L 142 313 L 140 324 L 124 324 Z" fill="var(--bg-surface)" />
                <path d="M 79 393 L 95 393 L 97 416 L 71 416 Z" fill="var(--bg-surface)" />
                <path d="M 125 393 L 141 393 L 149 416 L 123 416 Z" fill="var(--bg-surface)" />
                {/* Pelvis / zona neutra */}
                <path d="M 80 198 L 140 198 L 124 222 L 110 225 L 96 222 Z" fill="var(--bg-surface)" />
              </g>

              {/* Hombros frontales */}
              {renderMuscleRegion(
                "shoulders",
                <>
                  <path d="M 77 69 C 62 72, 54 84, 55 104 L 69 107 L 77 86 Z" />
                  <path d="M 143 69 C 158 72, 166 84, 165 104 L 151 107 L 143 86 Z" />
                </>
              )}

              {/* Pectorales */}
              {renderMuscleRegion(
                "chest",
                <>
                  <path d="M 78 72 L 108 75 L 108 112 L 80 110 L 76 90 Z" />
                  <path d="M 142 72 L 112 75 L 112 112 L 140 110 L 144 90 Z" />
                </>
              )}

              {/* Bíceps */}
              {renderMuscleRegion(
                "biceps",
                <>
                  <path d="M 55 107 L 70 109 L 65 154 L 49 152 Z" />
                  <path d="M 165 107 L 150 109 L 155 154 L 171 152 Z" />
                </>
              )}

              {/* Antebrazos */}
              {renderMuscleRegion(
                "forearms",
                <>
                  <path d="M 48 156 L 64 158 L 54 214 L 40 212 Z" />
                  <path d="M 172 156 L 156 158 L 166 214 L 180 212 Z" />
                </>
              )}

              {/* Core / Abdomen y Oblicuos */}
              {renderMuscleRegion(
                "core",
                <>
                  <path d="M 82 114 L 138 114 L 139 196 L 81 196 Z" />
                  <line x1="110" y1="116" x2="110" y2="194" strokeWidth="1" />
                  <line x1="88" y1="138" x2="132" y2="138" strokeWidth="1" />
                  <line x1="88" y1="162" x2="132" y2="162" strokeWidth="1" />
                </>
              )}

              {/* Cuádriceps */}
              {renderMuscleRegion(
                "quads",
                <>
                  <path d="M 75 214 L 104 226 L 100 311 L 76 311 L 70 258 Z" />
                  <path d="M 145 214 L 116 226 L 120 311 L 144 311 L 150 258 Z" />
                </>
              )}

              {/* Pantorrillas (borde visible frontal) */}
              {renderMuscleRegion(
                "calves",
                <>
                  <path d="M 76 326 L 98 326 L 95 391 L 79 391 L 73 356 Z" />
                  <path d="M 144 326 L 122 326 L 125 391 L 141 391 L 147 356 Z" />
                </>
              )}
            </svg>
          </div>
        )}

        {showBack && (
          <div className="border border-[var(--border-technical)] bg-[var(--bg-canvas)] rounded-[2px] p-3">
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-center text-[var(--text-secondary)] mb-2">
              Vista Posterior
            </p>
            <svg
              viewBox="0 0 220 440"
              className="w-full max-w-[210px] mx-auto h-auto touch-none select-none"
              role="img"
              aria-label="Mapa muscular vista posterior"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onPointerLeave={() => {
                onHoverMuscle(null);
                handlePointerEnd();
              }}
            >
              {/* Cabeza, cuello y estructura base posterior */}
              <g
                fill="none"
                stroke="var(--body-stroke)"
                strokeWidth="1.5"
                strokeLinejoin="round"
              >
                <ellipse cx="110" cy="30" rx="17" ry="20" fill="var(--bg-surface)" />
                <path d="M 101 49 L 101 64 L 119 64 L 119 49" fill="var(--bg-surface)" />
                {/* Manos */}
                <path d="M 41 216 L 36 234 L 46 237 L 54 218 Z" fill="var(--bg-surface)" />
                <path d="M 179 216 L 184 234 L 174 237 L 166 218 Z" fill="var(--bg-surface)" />
                {/* Corvas / Talones */}
                <path d="M 78 313 L 101 313 L 100 322 L 78 322 Z" fill="var(--bg-surface)" />
                <path d="M 119 313 L 142 313 L 142 322 L 120 322 Z" fill="var(--bg-surface)" />
                <path d="M 81 391 L 96 391 L 97 416 L 78 416 Z" fill="var(--bg-surface)" />
                <path d="M 124 391 L 139 391 L 142 416 L 123 416 Z" fill="var(--bg-surface)" />
              </g>

              {/* Hombros posteriores */}
              {renderMuscleRegion(
                "shoulders",
                <>
                  <path d="M 76 69 C 60 73, 53 85, 55 104 L 69 107 L 77 88 Z" />
                  <path d="M 144 69 C 160 73, 167 85, 165 104 L 151 107 L 143 88 Z" />
                </>
              )}

              {/* Espalda Alta (Trapecio y Dorsales) */}
              {renderMuscleRegion(
                "upper_back",
                <>
                  <path d="M 96 63 L 124 63 L 143 72 L 138 148 L 110 156 L 82 148 L 77 72 Z" />
                  <line x1="110" y1="64" x2="110" y2="155" strokeWidth="1" />
                </>
              )}

              {/* Tríceps */}
              {renderMuscleRegion(
                "triceps",
                <>
                  <path d="M 55 107 L 70 109 L 65 154 L 49 152 Z" />
                  <path d="M 165 107 L 150 109 L 155 154 L 171 152 Z" />
                </>
              )}

              {/* Antebrazos posteriores */}
              {renderMuscleRegion(
                "forearms",
                <>
                  <path d="M 48 156 L 64 158 L 54 214 L 40 212 Z" />
                  <path d="M 172 156 L 156 158 L 166 214 L 180 212 Z" />
                </>
              )}

              {/* Zona Lumbar */}
              {renderMuscleRegion(
                "lower_back",
                <path d="M 85 150 L 110 158 L 135 150 L 137 196 L 83 196 Z" />
              )}

              {/* Glúteos */}
              {renderMuscleRegion(
                "glutes",
                <>
                  <path d="M 77 198 L 109 198 L 109 243 L 75 241 C 72 226, 73 210, 77 198 Z" />
                  <path d="M 143 198 L 111 198 L 111 243 L 145 241 C 148 226, 147 210, 143 198 Z" />
                </>
              )}

              {/* Isquiotibiales */}
              {renderMuscleRegion(
                "hamstrings",
                <>
                  <path d="M 75 245 L 106 245 L 102 311 L 77 311 Z" />
                  <path d="M 145 245 L 114 245 L 118 311 L 143 311 Z" />
                </>
              )}

              {/* Pantorrillas (Gastrocnemio) */}
              {renderMuscleRegion(
                "calves",
                <>
                  <path d="M 77 324 L 102 324 L 97 389 L 81 389 L 74 352 Z" />
                  <path d="M 143 324 L 118 324 L 123 389 L 139 389 L 146 352 Z" />
                </>
              )}
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
