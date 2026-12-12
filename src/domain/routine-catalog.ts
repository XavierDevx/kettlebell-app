import type { FormatKind, RoutineFamily, RoutineType } from "./types";

export interface RoutineCatalogEntry {
  /** Etiqueta corta en mayúsculas para la tarjeta del carrusel. */
  code: string;
  label: string;
  hint: string;
  /** Etiqueta larga para el visor y las exportaciones. */
  fullLabel: string;
  family: RoutineFamily;
  /** Solo PPL y Upper/Lower tienen opción de frecuencia 1 o 2. */
  supportsFrequency: boolean;
}

export const ROUTINE_CATALOG: Record<RoutineType, RoutineCatalogEntry> = {
  weider: {
    code: "WEIDER",
    label: "Weider",
    hint: "Por grupos musculares",
    fullLabel: "Weider (Por Grupos Musculares)",
    family: "division",
    supportsFrequency: false,
  },
  ppl: {
    code: "PPL",
    label: "Push / Pull / Legs",
    hint: "Empuje, tracción y pierna",
    fullLabel: "Push / Pull / Legs",
    family: "division",
    supportsFrequency: true,
  },
  upper_lower: {
    code: "UPPER / LOWER",
    label: "Upper - Lower",
    hint: "Tren superior e inferior",
    fullLabel: "Upper / Lower (Tren Superior / Inferior)",
    family: "division",
    supportsFrequency: true,
  },
  fullbody: {
    code: "FULLBODY",
    label: "Fullbody",
    hint: "Cuerpo completo cada día",
    fullLabel: "Fullbody (Cuerpo Completo)",
    family: "division",
    supportsFrequency: false,
  },
  libre: {
    code: "LIBRE",
    label: "Libre",
    hint: "Tú eliges los músculos",
    fullLabel: "Libre (Músculos a tu Elección)",
    family: "libre",
    supportsFrequency: false,
  },
  arnold: {
    code: "ARNOLD",
    label: "Arnold",
    hint: "Pecho+espalda, hombros+brazos, piernas",
    fullLabel: "Arnold (Pecho+Espalda / Hombros+Brazos / Piernas)",
    family: "division",
    supportsFrequency: false,
  },
  push_pull: {
    code: "PUSH / PULL",
    label: "Push - Pull",
    hint: "Empuje y tracción alternados",
    fullLabel: "Push / Pull (Empuje y Tracción)",
    family: "division",
    supportsFrequency: false,
  },
  emom: {
    code: "EMOM",
    label: "EMOM",
    hint: "Cada minuto, un ejercicio",
    fullLabel: "EMOM (Cada Minuto)",
    family: "formato",
    supportsFrequency: false,
  },
  amrap: {
    code: "AMRAP",
    label: "AMRAP",
    hint: "Máximas rondas en el tiempo",
    fullLabel: "AMRAP (Máximas Rondas)",
    family: "formato",
    supportsFrequency: false,
  },
  tabata: {
    code: "TABATA",
    label: "Tabata",
    hint: "20 s trabajo / 10 s descanso",
    fullLabel: "Tabata (20/10)",
    family: "formato",
    supportsFrequency: false,
  },
  circuito: {
    code: "CIRCUITO",
    label: "Circuito",
    hint: "Estaciones de 40 s / 20 s",
    fullLabel: "Circuito (Estaciones)",
    family: "formato",
    supportsFrequency: false,
  },
};

export function isFormatType(type: RoutineType): type is FormatKind {
  return ROUTINE_CATALOG[type].family === "formato";
}
