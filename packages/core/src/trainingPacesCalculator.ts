import { type Pace, pace } from "./pace";

export type TrainingZoneKey = "footing" | "endurance" | "seuil" | "vma";

/**
 * Canonical training-zone vocabulary: key, display label and the pace
 * multiplier applied to the reference race pace (>1 slower, <1 faster).
 */
export interface TrainingZone {
  readonly key: TrainingZoneKey;
  readonly label: string;
  readonly coefficient: number;
}

export const TRAINING_ZONES: readonly TrainingZone[] = [
  { key: "footing", label: "Footing", coefficient: 1.3 },
  { key: "endurance", label: "Endurance", coefficient: 1.2 },
  { key: "seuil", label: "Seuil", coefficient: 1.06 },
  { key: "vma", label: "VMA", coefficient: 0.95 },
];

export interface TrainingZonePace {
  readonly key: TrainingZoneKey;
  readonly label: string;
  readonly secondsPerKm: Pace;
}

/**
 * Derive the four training-zone paces from a race pace.
 * Note: the reference is the pace of the *entered* race, not the predicted one.
 */
export const trainingPacesCalculator = {
  compute(racePace: Pace): TrainingZonePace[] {
    return TRAINING_ZONES.map((zone) => ({
      key: zone.key,
      label: zone.label,
      secondsPerKm: pace(racePace * zone.coefficient),
    }));
  },
};
