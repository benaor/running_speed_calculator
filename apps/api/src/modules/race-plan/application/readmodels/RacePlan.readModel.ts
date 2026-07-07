import type { RaceStrategy, TrainingZoneKey } from "core";

interface TrainingPaceRow {
  readonly zone: TrainingZoneKey;
  readonly label: string;
  readonly secondsPerKm: number;
}

interface SplitRow {
  readonly km: number;
  readonly paceSeconds: number;
  readonly cumulativeSeconds: number;
}

export interface RacePlanReadModel {
  readonly targetDistanceKm: number;
  readonly predictedTimeSeconds: number;
  readonly avgPaceSeconds: number;
  readonly strategy: RaceStrategy;
  readonly trainingPaces: TrainingPaceRow[];
  readonly splits: SplitRow[];
}
