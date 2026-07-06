import { Pace } from "../entities/Pace.entity";
import { TRAINING_ZONES, type TrainingZone } from "../entities/TrainingZone.entity";

export interface TrainingZonePace {
  zone: TrainingZone;
  pace: Pace;
}

export const trainingPacesCalculator = {
  compute(racePaceSeconds: number): TrainingZonePace[] {
    return TRAINING_ZONES.map((zone) => ({
      zone,
      pace: Pace.unsafe(racePaceSeconds * zone.paceCoefficient),
    }));
  },
};
