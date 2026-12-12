import { z } from "zod";
import { MUSCLE_IDS, ROUTINE_TYPES } from "./types";

export const routineTypeSchema = z.enum(ROUTINE_TYPES);

export const frequencySchema = z.union([z.literal(1), z.literal(2)]);

export const muscleIdSchema = z.enum(MUSCLE_IDS);

export const routineConfigSchema = z
  .object({
    routineType: routineTypeSchema,
    frequency: frequencySchema,
    durationMinutes: z
      .number()
      .int("La duración debe ser un número entero.")
      .min(1, "La duración mínima es 1 minuto.")
      .max(60, "La duración máxima es 60 minutos."),
    daysCount: z
      .number()
      .int("La cantidad de días debe ser un número entero.")
      .min(1, "Mínimo 1 día por semana.")
      .max(7, "Máximo 7 días por semana."),
    seed: z.number().int().min(0).max(999_999),
    freeMuscles: z.array(muscleIdSchema).max(MUSCLE_IDS.length).optional(),
  })
  .superRefine((config, ctx) => {
    if (config.routineType === "libre" && !config.freeMuscles?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["freeMuscles"],
        message: "Elige al menos un músculo para la rutina libre.",
      });
    }
  });

export const themeModeSchema = z.enum(["light", "dark"]);

export type ValidatedRoutineConfig = z.infer<typeof routineConfigSchema>;
