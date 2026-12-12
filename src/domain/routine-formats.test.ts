import { describe, expect, it } from "vitest";
import { generateWeeklyRoutine } from "./routine-generator";
import type { FormatKind, WeeklyRoutine } from "./types";

const FORMATS: readonly FormatKind[] = ["emom", "amrap", "tabata", "circuito"];
const DURATIONS = [1, 2, 3, 5, 6, 7, 10, 20, 45, 60] as const;

function build(
  format: FormatKind,
  durationMinutes: number,
  daysCount = 3
): WeeklyRoutine {
  return generateWeeklyRoutine({
    routineType: format,
    frequency: 1,
    durationMinutes,
    daysCount,
    seed: 3,
  });
}

describe.each(FORMATS)("format %s", (format) => {
  it.each(DURATIONS)("fills exactly %i min with a protocol block", (minutes) => {
    const routine = build(format, minutes);
    expect(routine.days).toHaveLength(3);
    for (const day of routine.days) {
      const total = day.blocks.reduce((sum, b) => sum + b.allocatedMinutes, 0);
      expect(total).toBe(minutes);
      expect(day.totalMinutes).toBe(minutes);
      for (const block of day.blocks) {
        expect(block.allocatedMinutes).toBeGreaterThanOrEqual(1);
        expect(block.exercises.length).toBeGreaterThanOrEqual(1);
      }
      const protocolBlocks = day.blocks.filter((b) => b.protocol);
      expect(protocolBlocks).toHaveLength(1);
      expect(protocolBlocks[0]?.protocol?.kind).toBe(format);
      expect(protocolBlocks[0]?.protocol?.summary.length).toBeGreaterThan(5);
    }
  });

  it("supports 1 and 7 days and labels the frequency as a format", () => {
    for (const days of [1, 7]) {
      const routine = build(format, 30, days);
      expect(routine.days).toHaveLength(days);
      expect(routine.frequencyLabel.startsWith("Formato ")).toBe(true);
    }
  });
});

describe("format specifics", () => {
  const protocolOf = (routine: WeeklyRoutine) =>
    routine.days[0]!.blocks.find((b) => b.protocol)!;

  it("EMOM states its minutes and uses 2 exercises when short", () => {
    const block = protocolOf(build("emom", 20));
    expect(block.protocol?.summary).toContain(`EMOM ${block.allocatedMinutes} min`);
    expect(protocolOf(build("emom", 8)).exercises).toHaveLength(2);
    expect(block.exercises).toHaveLength(3);
  });

  it("Tabata uses 4 exercises at 60 min and 20/10 timing", () => {
    const block = protocolOf(build("tabata", 60));
    expect(block.exercises).toHaveLength(4);
    expect(block.protocol?.summary).toContain("20 s");
    expect(block.protocol?.summary).toContain("10 s");
    expect(block.exercises[0]?.restSeconds).toBe(10);
  });

  it("Tabata shortens rounds under 4 minutes instead of overflowing", () => {
    const block = protocolOf(build("tabata", 3));
    expect(block.allocatedMinutes).toBe(3);
    expect(block.exercises).toHaveLength(1);
  });

  it("Circuit works 40 s and rests 20 s per station", () => {
    const block = protocolOf(build("circuito", 20));
    expect(block.exercises[0]?.repsOrTime).toContain("40s");
    expect(block.exercises[0]?.restSeconds).toBe(20);
    expect(block.protocol?.summary).toContain("40 s / 20 s");
  });

  it("AMRAP asks for maximum rounds", () => {
    expect(protocolOf(build("amrap", 15)).protocol?.summary).toContain("AMRAP");
  });

  it("rotates the day focus across the week", () => {
    const titles = build("emom", 20, 4).days.map((d) => d.focusTitle);
    expect(new Set(titles).size).toBe(4);
  });
});
