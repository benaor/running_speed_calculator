import type { RaceStrategy } from "../../core/entities/RaceStrategy.entity";
import type { TrainingZoneKey } from "../../core/entities/TrainingZone.entity";

export interface TrainingPaceReadModel {
  zoneKey: TrainingZoneKey;
  label: string;
  hint: string;
  paceSeconds: number;
}

export interface RacePlanRowReadModel {
  km: number;
  isPartial: boolean;
  paceSeconds: number;
  cumulativeSeconds: number;
}

export interface RacePredictionReadModel {
  readonly targetDistanceKm: number;
  readonly predictedTimeSeconds: number;
  readonly avgPaceSeconds: number;
  readonly strategy: RaceStrategy;
  readonly trainingPaces: TrainingPaceReadModel[];
  readonly plan: RacePlanRowReadModel[];
}
