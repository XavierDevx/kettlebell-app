import { describe, expect, it } from "vitest";
import { KETTLEBELL_EXERCISES } from "./kettlebell-exercises";
import {
  MUSCLE_DEFINITIONS,
  filterExercisesByMuscles,
  getRelatedMuscleSet,
} from "./muscle-relations";
import { generateWeeklyRoutine } from "./routine-generator";
import { routineConfigSchema } from "./schemas";
import { MUSCLE_IDS, ROUTINE_TYPES } from "./types";

describe("routineConfigSchema", () => {
  it("accepts valid bounds (1-60 min, 1-7 days)", () => {
    const min = routineConfigSchema.safeParse({
      routineType: "fullbody",
      frequency: 1,
      durationMinutes: 1,
      daysCount: 1,
      seed: 0,
    });
    const max = routineConfigSchema.safeParse({
      routineType: "ppl",
      frequency: 2,
      durationMinutes: 60,
      daysCount: 7,
      seed: 42,
    });
    expect(min.success).toBe(true);
    expect(max.success).toBe(true);
  });

  it("rejects out-of-range duration and days", () => {
    expect(
      routineConfigSchema.safeParse({
        routineType: "weider",
        frequency: 1,
        durationMinutes: 0,
        daysCount: 3,
        seed: 1,
      }).success
    ).toBe(false);

    expect(
      routineConfigSchema.safeParse({
        routineType: "weider",
        frequency: 1,
        durationMinutes: 61,
        daysCount: 3,
        seed: 1,
      }).success
    ).toBe(false);

    expect(
      routineConfigSchema.safeParse({
        routineType: "weider",
        frequency: 1,
        durationMinutes: 30,
        daysCount: 8,
        seed: 1,
      }).success
    ).toBe(false);
  });
});

describe("generateWeeklyRoutine", () => {
  it("generates exact day count and matching duration across all splits and frequencies", () => {
    for (const routineType of ROUTINE_TYPES) {
      for (const frequency of [1, 2] as const) {
        for (const daysCount of [1, 4, 7]) {
          for (const durationMinutes of [1, 15, 35, 60]) {
            const routine = generateWeeklyRoutine({
              routineType,
              frequency,
              daysCount,
              durationMinutes,
              seed: 1,
            });

            expect(routine.days).toHaveLength(daysCount);
            for (const day of routine.days) {
              expect(day.totalMinutes).toBe(durationMinutes);
              expect(day.blocks.length).toBeGreaterThanOrEqual(1);
              for (const block of day.blocks) {
                expect(block.exercises.length).toBeGreaterThanOrEqual(1);
              }
            }
          }
        }
      }
    }
  });

  it("provides adaptation note when PPL F2 has fewer than 6 days", () => {
    const routine = generateWeeklyRoutine({
      routineType: "ppl",
      frequency: 2,
      daysCount: 4,
      durationMinutes: 30,
      seed: 1,
    });
    expect(routine.adaptationNote).toBeDefined();
    expect(routine.frequencyLabel).toBe("Frecuencia 2");
  });
});

describe("muscle relations and kettlebell exercise catalog", () => {
  it("covers all 12 muscle groups with primary exercises and valid related muscles", () => {
    for (const muscleId of MUSCLE_IDS) {
      const def = MUSCLE_DEFINITIONS[muscleId];
      expect(def.relatedMuscles.length).toBeGreaterThanOrEqual(2);
      for (const rel of def.relatedMuscles) {
        expect(MUSCLE_DEFINITIONS[rel]).toBeDefined();
      }

      const primaryMatches = filterExercisesByMuscles(
        KETTLEBELL_EXERCISES,
        [muscleId],
        false
      ).filter((m) => m.matchKind === "primary");
      expect(primaryMatches.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("expands related muscles cleanly without duplicating primary selections", () => {
    const related = getRelatedMuscleSet(["chest"]);
    expect(related.has("chest")).toBe(false);
    expect(related.has("triceps")).toBe(true);
    expect(related.has("shoulders")).toBe(true);

    const withRelated = filterExercisesByMuscles(
      KETTLEBELL_EXERCISES,
      ["chest"],
      true
    );
    const exactOnly = filterExercisesByMuscles(
      KETTLEBELL_EXERCISES,
      ["chest"],
      false
    );
    expect(withRelated.length).toBeGreaterThan(exactOnly.length);
  });
});
