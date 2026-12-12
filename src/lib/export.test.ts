import { describe, expect, it } from "vitest";
import { generateWeeklyRoutine } from "@/domain/routine-generator";
import { formatBlockTitle } from "./block-title";
import { buildRoutineExcelSheets } from "./export-excel";
import {
  buildRoutineFilename,
  createRoutinePdfDocument,
} from "./export-pdf";

describe("routine exporters", () => {
  const sampleRoutine = generateWeeklyRoutine({
    routineType: "upper_lower",
    frequency: 2,
    durationMinutes: 40,
    daysCount: 4,
    seed: 2,
  });

  it("builds deterministic filenames for pdf and xlsx", () => {
    expect(buildRoutineFilename(sampleRoutine, "pdf")).toBe(
      "STRNGKB-upper_lower-4d-40m.pdf"
    );
    expect(buildRoutineFilename(sampleRoutine, "xlsx")).toBe(
      "STRNGKB-upper_lower-4d-40m.xlsx"
    );
  });

  it("creates a non-empty PDF document", () => {
    const doc = createRoutinePdfDocument(sampleRoutine);
    const pdfArrayBuffer = doc.output("arraybuffer");
    expect(pdfArrayBuffer.byteLength).toBeGreaterThan(1000);
  });

  it("creates Excel sheets with summary and full weekly schedule rows", () => {
    const sheets = buildRoutineExcelSheets(sampleRoutine);
    expect(sheets).toHaveLength(2);
    expect(sheets[0]?.sheet).toBe("Resumen");
    expect(sheets[1]?.sheet).toBe("Rutina Semanal");

    const totalExercises = sampleRoutine.days.reduce(
      (sum, d) =>
        sum + d.blocks.reduce((bSum, b) => bSum + b.exercises.length, 0),
      0
    );

    const scheduleData = (sheets[1] as { data: unknown[] }).data;
    expect(scheduleData.length).toBe(totalExercises + 1);
  });

  it("appends the format protocol to block titles", () => {
    const tabata = generateWeeklyRoutine({
      routineType: "tabata",
      frequency: 1,
      durationMinutes: 30,
      daysCount: 2,
      seed: 1,
    });
    const blocks = tabata.days[0]!.blocks;
    const protocolBlock = blocks.find((b) => b.protocol)!;
    expect(formatBlockTitle(protocolBlock)).toContain("Tabata ·");
    const plain = blocks.find((b) => !b.protocol)!;
    expect(formatBlockTitle(plain)).toBe(plain.title);

    expect(createRoutinePdfDocument(tabata).output("arraybuffer").byteLength).toBeGreaterThan(1000);
    const sheets = buildRoutineExcelSheets(tabata);
    expect(JSON.stringify(sheets[1])).toContain("Tabata ·");
  });
});
