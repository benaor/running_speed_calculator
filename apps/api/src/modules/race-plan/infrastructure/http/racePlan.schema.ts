import { z } from "zod";
import type { BuildRacePlanInput } from "../../application/queries/BuildRacePlan.query";

// Validation at the HTTP boundary. Zod lives only in the infrastructure layer.
// Intensity is a percentage (0..25) — the same unit as core and the web client.
export const racePlanSchema = z
  .object({
    recentDistanceKm: z.number().positive(),
    recentTimeSeconds: z.number().positive(),
    targetDistanceKm: z.number().positive(),
    strategy: z.enum(["steady", "negativeSplit"]),
    intensity: z.number().min(0).max(25).optional(),
  })
  .strict();

export type RacePlanBody = z.infer<typeof racePlanSchema>;

// The schema must produce exactly what the application query consumes.
const _assertBodyMatchesQueryInput: BuildRacePlanInput = {} as RacePlanBody;
void _assertBodyMatchesQueryInput;
