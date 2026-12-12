import { BRAND_CONFIG } from "@/config/brand";

interface StrngkbLogoProps {
  className?: string;
}

/**
 * Logotipo vectorial STRNG:KB basado en la Biblia de Marca.
 * Adapta automáticamente la tinta del bloque tipográfico en modo claro/oscuro
 * manteniendo el imagotipo de kettlebell en Rojo Señalética (#E62E2D) y
 * respetando el ancho mínimo de 110px.
 */
export function StrngkbLogo({ className = "" }: StrngkbLogoProps) {
  return (
    <div
      className={`inline-flex items-center py-1 px-1.5 min-w-[110px] ${className}`}
      aria-label={`${BRAND_CONFIG.name} — ${BRAND_CONFIG.tagline}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 420 120"
        className="h-9 sm:h-10 w-auto min-w-[110px]"
        role="img"
        aria-label="STRNG:KB Logo"
      >
        <text
          x="16"
          y="92"
          fill="var(--text-primary)"
          style={{
            fontFamily:
              "var(--font-display), 'Helvetica Neue', 'Inter', 'Arial Black', sans-serif",
            fontWeight: 900,
            fontSize: "64px",
            letterSpacing: "-2px",
          }}
        >
          STRNG:
        </text>

        <g transform="translate(278, 12)">
          <path
            d="M 24 36 L 24 22 C 24 10, 32 4, 48 4 L 64 4 C 80 4, 88 10, 88 22 L 88 36"
            fill="none"
            stroke="#E62E2D"
            strokeWidth="11"
            strokeLinecap="square"
          />
          <path
            d="M 22 34 L 90 34 C 104 44, 110 60, 106 78 C 103 90, 94 96, 82 96 L 30 96 C 18 96, 9 90, 6 78 C 2 60, 8 44, 22 34 Z"
            fill="#E62E2D"
          />
          <text
            x="56"
            y="76"
            textAnchor="middle"
            fill="#FFFFFF"
            style={{
              fontFamily:
                "var(--font-display), 'Helvetica Neue', 'Inter', 'Arial Black', sans-serif",
              fontWeight: 900,
              fontSize: "32px",
              letterSpacing: "-1px",
            }}
          >
            KB
          </text>
        </g>
      </svg>
    </div>
  );
}
