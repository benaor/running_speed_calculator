import type { TrainingZoneKey } from "core";

export type { TrainingZoneKey } from "core";

// UI copy attached to each core training zone. The zone vocabulary itself
// (keys, labels, coefficients) lives in the shared `core` package.
export const ZONE_HINTS: Record<TrainingZoneKey, string> = {
  footing: "récupération",
  endurance: "fondamentale",
  seuil: "tempo",
  vma: "fractionné",
};
