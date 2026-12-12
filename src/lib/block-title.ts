import type { WorkoutBlock } from "@/domain/types";

/** Título del bloque; en formatos añade el resumen del protocolo. */
export function formatBlockTitle(block: WorkoutBlock): string {
  return block.protocol
    ? `${block.title} — ${block.protocol.summary}`
    : block.title;
}
