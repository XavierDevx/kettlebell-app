import type { KettlebellExercise } from "@/domain/types";

/** Antepone el basePath de despliegue (GitHub Pages) a una ruta de `public/`. */
export function assetUrl(path: string): string {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
  return `${base}/${path.replace(/^\/+/, "")}`;
}

/** Imágenes de posición inicial y final; vacío si el ejercicio no tiene ilustración. */
export function getIllustrationFrames(exercise: KettlebellExercise): readonly string[] {
  if (!exercise.illustration) return [];
  const { dir } = exercise.illustration;
  return [0, 1].map((frame) => assetUrl(`/exercises/${dir}/${frame}.jpg`));
}

/** Vídeo curado si existe; si no, una búsqueda de YouTube con el nombre. */
export function getVideoUrl(exercise: KettlebellExercise): string {
  if (exercise.videoId) {
    return `https://www.youtube.com/watch?v=${encodeURIComponent(exercise.videoId)}`;
  }
  const query = encodeURIComponent(`${exercise.name} kettlebell técnica`);
  return `https://www.youtube.com/results?search_query=${query}`;
}
