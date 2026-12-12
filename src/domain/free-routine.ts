import type { MuscleId } from "./types";

/**
 * Reparte los músculos elegidos por el usuario entre los días de la semana.
 *
 * Contrato:
 * - Devuelve exactamente `days` listas, ninguna vacía.
 * - Todo músculo de entrada aparece en al menos un día.
 * - Un día no repite músculo.
 * - Es determinista (misma entrada, misma salida).
 *
 * Se asume `muscles.length >= 1` y `1 <= days <= 7` (el esquema ya lo valida).
 */
export function distributeMusclesAcrossDays(
  muscles: readonly MuscleId[],
  days: number
): MuscleId[][] {
  // Sin duplicados, respetando el orden en que el usuario los eligió.
  const unique = [...new Set(muscles)];
  const dayCount = Math.max(1, days);

  // Más músculos que días: reparto en rondas (0,1,2,0,1,2…) para que cada día
  // quede con un grupo de tamaño similar y ninguno vacío.
  if (unique.length >= dayCount) {
    const buckets: MuscleId[][] = Array.from({ length: dayCount }, () => []);
    unique.forEach((muscle, i) => buckets[i % dayCount]!.push(muscle));
    return buckets;
  }

  // Menos músculos que días: se rota para repetir cada músculo con la misma
  // frecuencia (día d → músculo d mod n); así todos aparecen al menos una vez.
  return Array.from({ length: dayCount }, (_, d) => [
    unique[d % unique.length]!,
  ]);
}
