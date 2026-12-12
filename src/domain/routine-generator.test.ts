import { describe, expect, it } from "vitest";
import { KETTLEBELL_EXERCISES } from "./kettlebell-exercises";
import {
  MUSCLE_DEFINITIONS,
  filterExercisesByMuscles,
  getRelatedMuscleSet,
} from "./muscle-relations";
import { generateWeeklyRoutine } from "./routine-generator";
import { ROUTINE_CATALOG, isFormatType } from "./routine-catalog";
import { routineConfigSchema } from "./schemas";
import { MUSCLE_IDS, ROUTINE_TYPES } from "./types";
import type { RoutineType } from "./types";

// Tipos cuya generación aún no está implementada (se vacía tarea a tarea).
const PENDING_TYPES: ReadonlySet<RoutineType> = new Set<RoutineType>([
  "emom",
  "amrap",
  "tabata",
  "circuito",
]);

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

describe("routine catalog and schema", () => {
  it("defines 11 routine types, each with a catalog entry", () => {
    expect(ROUTINE_TYPES).toHaveLength(11);
    for (const type of ROUTINE_TYPES) {
      const entry = ROUTINE_CATALOG[type];
      expect(entry.label.length).toBeGreaterThan(0);
      expect(entry.fullLabel.length).toBeGreaterThan(0);
      expect(["division", "libre", "formato"]).toContain(entry.family);
    }
  });

  it("only PPL and Upper/Lower support the weekly frequency option", () => {
    const withFrequency = ROUTINE_TYPES.filter(
      (type) => ROUTINE_CATALOG[type].supportsFrequency
    );
    expect(withFrequency).toEqual(["ppl", "upper_lower"]);
  });

  it("flags only the four formats as format types", () => {
    expect(ROUTINE_TYPES.filter(isFormatType)).toEqual([
      "emom",
      "amrap",
      "tabata",
      "circuito",
    ]);
  });

  it("requires at least one muscle for the free routine", () => {
    const base = {
      routineType: "libre",
      frequency: 1,
      durationMinutes: 30,
      daysCount: 3,
      seed: 1,
    } as const;
    const missing = routineConfigSchema.safeParse(base);
    expect(missing.success).toBe(false);
    expect(JSON.stringify(missing.error?.issues)).toContain("músculo");

    expect(
      routineConfigSchema.safeParse({ ...base, freeMuscles: [] }).success
    ).toBe(false);
    expect(
      routineConfigSchema.safeParse({
        ...base,
        freeMuscles: ["chest", "glutes"],
      }).success
    ).toBe(true);
    expect(
      routineConfigSchema.safeParse({ ...base, freeMuscles: ["wings"] })
        .success
    ).toBe(false);
  });

  it("does not require free muscles for other routine types", () => {
    expect(
      routineConfigSchema.safeParse({
        routineType: "emom",
        frequency: 1,
        durationMinutes: 20,
        daysCount: 3,
        seed: 1,
      }).success
    ).toBe(true);
  });
});

describe("Arnold and Push-Pull splits", () => {
  const build = (
    routineType: "arnold" | "push_pull",
    daysCount: number,
    durationMinutes = 30
  ) =>
    generateWeeklyRoutine({
      routineType,
      frequency: 1,
      durationMinutes,
      daysCount,
      seed: 1,
    });

  it("cycles Arnold A/B/C and always fills the chosen duration", () => {
    const three = build("arnold", 3);
    expect(three.days.map((d) => d.focusTitle.slice(0, 8))).toEqual([
      "Arnold A",
      "Arnold B",
      "Arnold C",
    ]);
    for (let days = 1; days <= 7; days++) {
      const routine = build("arnold", days);
      expect(routine.days).toHaveLength(days);
      for (const day of routine.days) expect(day.totalMinutes).toBe(30);
    }
    expect(build("arnold", 6).days[3]?.focusTitle).toMatch(/^Arnold A/);
  });

  it("explains the trimmed cycle when Arnold has fewer than 3 days", () => {
    expect(build("arnold", 2).adaptationNote).toBeDefined();
    expect(build("arnold", 3).adaptationNote).toBeUndefined();
  });

  it("alternates Push and Pull, adding Legs from 5 days", () => {
    expect(build("push_pull", 4).days.map((d) => d.focusTitle.split(" ")[0])).toEqual([
      "Push",
      "Pull",
      "Push",
      "Pull",
    ]);
    const six = build("push_pull", 6);
    expect(six.days.map((d) => d.focusTitle.split(" ")[0])).toEqual([
      "Push",
      "Pull",
      "Legs",
      "Push",
      "Pull",
      "Legs",
    ]);
    expect(six.adaptationNote).toBeDefined();
    expect(build("push_pull", 4).adaptationNote).toBeUndefined();
  });

  it("targets the right muscles on each Push-Pull day", () => {
    const [push, pull] = build("push_pull", 2).days;
    expect(push?.targetMuscles).toContain("chest");
    expect(push?.targetMuscles).not.toContain("upper_back");
    expect(pull?.targetMuscles).toContain("upper_back");
    expect(pull?.targetMuscles).not.toContain("chest");
  });

  it("reports a clear frequency label for both splits", () => {
    expect(build("arnold", 3).frequencyLabel).toBe("División por grupos");
    expect(build("push_pull", 3).frequencyLabel).toBe("División por grupos");
  });
});

describe("generateWeeklyRoutine", () => {
  it("generates exact day count and matching duration across all splits and frequencies", () => {
    for (const routineType of ROUTINE_TYPES) {
      if (PENDING_TYPES.has(routineType)) continue;
      for (const frequency of [1, 2] as const) {
        for (const daysCount of [1, 4, 7]) {
          for (const durationMinutes of [1, 15, 35, 60]) {
            const routine = generateWeeklyRoutine({
              routineType,
              frequency,
              daysCount,
              durationMinutes,
              seed: 1,
              freeMuscles: ["chest", "glutes"],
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

  it("builds the free routine from the muscles the user picked", () => {
    const routine = generateWeeklyRoutine({
      routineType: "libre",
      frequency: 1,
      durationMinutes: 30,
      daysCount: 4,
      seed: 1,
      freeMuscles: ["chest", "glutes"],
    });
    expect(routine.days).toHaveLength(4);
    expect(routine.frequencyLabel).toBe("Selección libre");
    const trained = new Set(routine.days.flatMap((day) => day.targetMuscles));
    expect(trained).toEqual(new Set(["chest", "glutes"]));
    for (const day of routine.days) {
      expect(day.focusTitle.startsWith("Libre — ")).toBe(true);
      expect(day.totalMinutes).toBe(30);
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
