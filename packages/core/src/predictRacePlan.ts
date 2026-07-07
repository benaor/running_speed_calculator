import type { Kilometers } from "./kilometers";
import { type Pace, pace } from "./pace";
import type { RacePlanRow, RaceStrategy } from "./racePlanBuilder";
import { racePlanBuilder } from "./racePlanBuilder";
import { riegelPredictor } from "./riegelPredictor";
import type { Seconds } from "./seconds";
import type { TrainingZonePace } from "./trainingPacesCalculator";
import { trainingPacesCalculator } from "./trainingPacesCalculator";

export interface PredictRacePlanInput {
  readonly recentDistance: Kilometers;
  readonly recentTime: Seconds;
  readonly targetDistance: Kilometers;
  readonly strategy: RaceStrategy;
  /** Negative-split intensity as a percentage (0..25). Ignored when steady. */
  readonly intensity?: number;
}

export interface RacePlanPrediction {
  readonly predictedTime: Seconds;
  readonly avgPace: Pace;
  readonly trainingPaces: TrainingZonePace[];
  readonly rows: RacePlanRow[];
}

/**
 * The single "predict a race plan" use case, shared by every app:
 * Riegel prediction → average pace → training zones → per-km splits.
 *
 * Training zones are derived from the pace of the *entered* race (per the
 * spec), not the predicted one.
 */
export const predictRacePlan = (input: PredictRacePlanInput): RacePlanPrediction => {
  const predictedTime = riegelPredictor.predict(
    { distance: input.recentDistance, time: input.recentTime },
    input.targetDistance,
  );
  const avgPace = pace(predictedTime / input.targetDistance);
  const enteredPace = pace(input.recentTime / input.recentDistance);

  return {
    predictedTime,
    avgPace,
    trainingPaces: trainingPacesCalculator.compute(enteredPace),
    rows: racePlanBuilder.build({
      targetDistance: input.targetDistance,
      predictedTime,
      strategy: input.strategy,
      intensity: input.intensity,
    }),
  };
};
