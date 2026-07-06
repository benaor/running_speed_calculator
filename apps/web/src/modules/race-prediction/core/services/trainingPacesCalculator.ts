import { Pace } from "../entities/Pace.entity";
import type { Speed } from "../entities/Speed.entity";
import { TRAINING_ZONES, type TrainingZone } from "../entities/TrainingZone.entity";

export interface TrainingZonePace {
  zone: TrainingZone;
  pace: Pace;
}

export const trainingPacesCalculator = {
  compute(vma: Speed): TrainingZonePace[] {
    return TRAINING_ZONES.map((zone) => ({
      zone,
      pace: Pace.unsafe(3600 / (vma * zone.fractionOfVma)),
    }));
  },
};
