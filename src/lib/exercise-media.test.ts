import { describe, expect, it } from "vitest";
import { KETTLEBELL_EXERCISES } from "@/domain/kettlebell-exercises";
import { getVideoUrl } from "./exercise-media";

const bulgarian = KETTLEBELL_EXERCISES.find(
  (e) => e.id === "kb-bulgarian-split-squat"
)!;

describe("getVideoUrl", () => {
  it("builds an encoded YouTube search from the exercise name", () => {
    const url = getVideoUrl(bulgarian);
    expect(url).toContain("https://www.youtube.com/results?search_query=");
    expect(url).toContain(encodeURIComponent("Sentadilla Búlgara con Kettlebell"));
  });

  it("links the curated video directly when a videoId is set", () => {
    expect(getVideoUrl({ ...bulgarian, videoId: "abc123" })).toBe(
      "https://www.youtube.com/watch?v=abc123"
    );
  });
});
