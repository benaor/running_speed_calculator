import type { RaceStrategy } from "../../core/entities/RaceStrategy.entity";
import type { TrainingZoneKey } from "../../core/entities/TrainingZone.entity";

export interface TrainingPaceReadModel {
  readonly zoneKey: TrainingZoneKey;
  readonly label: string;
  readonly hint: string;
  readonly paceSeconds: number;
}

export interface RacePlanRowReadModel {
  readonly km: number;
  readonly isPartial: boolean;
  readonly paceSeconds: number;
  readonly cumulativeSeconds: number;
}

export interface RacePredictionReadModel {
  readonly targetDistanceKm: number;
  readonly predictedTimeSeconds: number;
  readonly avgPaceSeconds: number;
  readonly strategy: RaceStrategy;
  readonly trainingPaces: TrainingPaceReadModel[];
  readonly plan: RacePlanRowReadModel[];
}
