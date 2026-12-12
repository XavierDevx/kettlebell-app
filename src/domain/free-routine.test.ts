import { describe, expect, it } from "vitest";
import { distributeMusclesAcrossDays } from "./free-routine";
import { MUSCLE_IDS } from "./types";
import type { MuscleId } from "./types";

function union(days: readonly (readonly MuscleId[])[]): Set<MuscleId> {
  return new Set(days.flat());
}

describe("distributeMusclesAcrossDays", () => {
  it("puts all 12 muscles in the only day", () => {
    const result = distributeMusclesAcrossDays(MUSCLE_IDS, 1);
    expect(result).toHaveLength(1);
    expect(union(result).size).toBe(12);
  });

  it("repeats a single muscle on every one of 7 days", () => {
    const result = distributeMusclesAcrossDays(["glutes"], 7);
    expect(result).toHaveLength(7);
    for (const day of result) expect(day).toEqual(["glutes"]);
  });

  it("covers every muscle with no empty day when muscles equal days", () => {
    const muscles: MuscleId[] = ["chest", "quads", "upper_back"];
    const result = distributeMusclesAcrossDays(muscles, 3);
    expect(result).toHaveLength(3);
    for (const day of result) expect(day.length).toBeGreaterThanOrEqual(1);
    expect(union(result)).toEqual(new Set(muscles));
  });

  it("groups more muscles than days without losing any", () => {
    const muscles: MuscleId[] = ["chest", "shoulders", "triceps", "quads", "glutes"];
    const result = distributeMusclesAcrossDays(muscles, 2);
    expect(result).toHaveLength(2);
    for (const day of result) expect(day.length).toBeGreaterThanOrEqual(1);
    expect(union(result)).toEqual(new Set(muscles));
  });

  it("never repeats a muscle inside the same day", () => {
    const result = distributeMusclesAcrossDays(["chest", "glutes"], 5);
    for (const day of result) expect(new Set(day).size).toBe(day.length);
  });

  it("is deterministic", () => {
    const muscles: MuscleId[] = ["core", "biceps", "calves", "chest"];
    expect(distributeMusclesAcrossDays(muscles, 3)).toEqual(
      distributeMusclesAcrossDays(muscles, 3)
    );
  });
});
