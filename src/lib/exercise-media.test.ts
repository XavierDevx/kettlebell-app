import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KETTLEBELL_EXERCISES } from "@/domain/kettlebell-exercises";
import { assetUrl, getIllustrationFrames, getVideoUrl } from "./exercise-media";

const goblet = KETTLEBELL_EXERCISES.find((e) => e.id === "kb-goblet-squat")!;
const bulgarian = KETTLEBELL_EXERCISES.find(
  (e) => e.id === "kb-bulgarian-split-squat"
)!;

afterEach(() => vi.unstubAllEnvs());

describe("exercise media helpers", () => {
  it("prefixes assets with the base path and keeps a single slash", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/kettlebell-app");
    expect(assetUrl("/a/b.jpg")).toBe("/kettlebell-app/a/b.jpg");
    expect(assetUrl("a/b.jpg")).toBe("/kettlebell-app/a/b.jpg");
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "");
    expect(assetUrl("/a/b.jpg")).toBe("/a/b.jpg");
  });

  it("returns two frames only for exercises with an illustration", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "");
    expect(getIllustrationFrames(goblet)).toEqual([
      "/exercises/Goblet_Squat/0.jpg",
      "/exercises/Goblet_Squat/1.jpg",
    ]);
    expect(getIllustrationFrames(bulgarian)).toEqual([]);
  });

  it("builds an encoded YouTube search, or a direct link with videoId", () => {
    const url = getVideoUrl(bulgarian);
    expect(url).toContain("https://www.youtube.com/results?search_query=");
    expect(url).toContain(encodeURIComponent("Sentadilla Búlgara con Kettlebell"));
    expect(getVideoUrl({ ...bulgarian, videoId: "abc123" })).toBe(
      "https://www.youtube.com/watch?v=abc123"
    );
  });

  it("ships both image files for every illustrated exercise", () => {
    const illustrated = KETTLEBELL_EXERCISES.filter((e) => e.illustration);
    expect(illustrated.length).toBeGreaterThanOrEqual(14);
    for (const ex of illustrated) {
      for (const frame of [0, 1]) {
        expect(
          existsSync(join(process.cwd(), "public/exercises", ex.illustration!.dir, `${frame}.jpg`))
        ).toBe(true);
      }
    }
  });
});
