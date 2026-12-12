import type { KettlebellExercise } from "@/domain/types";

/** Vídeo curado si existe; si no, una búsqueda de YouTube con el nombre. */
export function getVideoUrl(exercise: KettlebellExercise): string {
  if (exercise.videoId) {
    return `https://www.youtube.com/watch?v=${encodeURIComponent(exercise.videoId)}`;
  }
  const query = encodeURIComponent(`${exercise.name} kettlebell técnica`);
  return `https://www.youtube.com/results?search_query=${query}`;
}
