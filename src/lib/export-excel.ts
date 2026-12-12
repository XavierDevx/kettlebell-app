import { formatBlockTitle } from "./block-title";
import writeXlsxFile, { type Row, type Sheet } from "write-excel-file/browser";
import { getMuscleDefinition } from "@/domain/muscle-relations";
import type { WeeklyRoutine } from "@/domain/types";
import { buildRoutineFilename } from "./export-pdf";

type BrowserSheet = Sheet<Blob | ArrayBuffer | string>;

export function buildRoutineExcelSheets(
  routine: WeeklyRoutine
): BrowserSheet[] {
  const headerStyle = {
    fontWeight: "bold" as const,
    color: "#FFFFFF",
    backgroundColor: "#0D0E10",
  };

  const accentHeaderStyle = {
    fontWeight: "bold" as const,
    color: "#FFFFFF",
    backgroundColor: "#E62E2D",
  };

  const summaryRows: Row[] = [
    [
      { value: "STRNG:KB — RESUMEN DE RUTINA", ...accentHeaderStyle },
      { value: "", ...accentHeaderStyle },
    ],
    [{ value: "Parámetro", ...headerStyle }, { value: "Valor", ...headerStyle }],
    [{ value: "Tipo de rutina", type: String }, { value: routine.routineLabel, type: String }],
    [{ value: "Frecuencia", type: String }, { value: routine.frequencyLabel, type: String }],
    [
      { value: "Duración por sesión (min)", type: String },
      { value: routine.config.durationMinutes, type: Number },
    ],
    [
      { value: "Días por semana", type: String },
      { value: routine.config.daysCount, type: Number },
    ],
    [
      { value: "Nota de distribución", type: String },
      {
        value:
          routine.adaptationNote ??
          "Distribución estándar según frecuencia seleccionada.",
        type: String,
      },
    ],
    [
      { value: "Fecha de generación", type: String },
      { value: routine.generatedAtIso.slice(0, 10), type: String },
    ],
  ];

  const scheduleRows: Row[] = [
    [
      { value: "Día", ...accentHeaderStyle },
      { value: "Enfoque", ...accentHeaderStyle },
      { value: "Bloque", ...accentHeaderStyle },
      { value: "Min. Bloque", ...accentHeaderStyle },
      { value: "Ejercicio Kettlebell", ...accentHeaderStyle },
      { value: "Patrón", ...accentHeaderStyle },
      { value: "Nivel", ...accentHeaderStyle },
      { value: "Músculos Primarios", ...accentHeaderStyle },
      { value: "Músculos Relacionados", ...accentHeaderStyle },
      { value: "Series", ...accentHeaderStyle },
      { value: "Reps / Tiempo", ...accentHeaderStyle },
      { value: "Descanso (s)", ...accentHeaderStyle },
      { value: "Indicaciones Técnicas", ...accentHeaderStyle },
    ],
  ];

  for (const day of routine.days) {
    for (const block of day.blocks) {
      for (const item of block.exercises) {
        const primary = item.exercise.primaryMuscles
          .map((m) => getMuscleDefinition(m).name)
          .join(", ");
        const secondary = item.exercise.secondaryMuscles
          .map((m) => getMuscleDefinition(m).name)
          .join(", ");

        scheduleRows.push([
          { value: day.label, type: String },
          { value: day.focusTitle, type: String },
          { value: formatBlockTitle(block), type: String },
          { value: block.allocatedMinutes, type: Number },
          { value: item.exercise.name, type: String },
          { value: item.exercise.pattern, type: String },
          { value: item.exercise.level, type: String },
          { value: primary, type: String },
          { value: secondary, type: String },
          { value: item.sets, type: Number },
          { value: item.repsOrTime, type: String },
          { value: item.restSeconds, type: Number },
          {
            value: `${item.intensityCue} · ${item.exercise.cues.join(" ")}`,
            type: String,
          },
        ]);
      }
    }
  }

  return [
    {
      sheet: "Resumen",
      data: summaryRows,
      columns: [{ width: 28 }, { width: 52 }],
    },
    {
      sheet: "Rutina Semanal",
      data: scheduleRows,
      columns: [
        { width: 10 },
        { width: 34 },
        { width: 28 },
        { width: 12 },
        { width: 34 },
        { width: 14 },
        { width: 14 },
        { width: 28 },
        { width: 30 },
        { width: 10 },
        { width: 16 },
        { width: 14 },
        { width: 64 },
      ],
    },
  ];
}

export async function downloadRoutineExcel(
  routine: WeeklyRoutine
): Promise<string> {
  const filename = buildRoutineFilename(routine, "xlsx");
  const sheets = buildRoutineExcelSheets(routine);
  await writeXlsxFile(sheets).toFile(filename);
  return filename;
}
