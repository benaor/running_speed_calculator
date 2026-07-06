import { Distance } from "../../core/entities/Distance.entity";
import { Duration } from "../../core/entities/Duration.entity";
import { RaceStrategy } from "../../core/entities/RaceStrategy.entity";
import { type RaceSegment, racePlanBuilder } from "../../core/services/racePlanBuilder";
import { riegelPredictor } from "../../core/services/riegelPredictor";
import {
  type TrainingZonePace,
  trainingPacesCalculator,
} from "../../core/services/trainingPacesCalculator";
import { err, ok, type Result } from "../../core/shared/Result";
import type { RacePredictionReadModel } from "../readmodels/RacePrediction.readModel";

export interface PredictRacePlanInput {
  recentDistanceKm: string;
  recentTime: string;
  targetDistanceKm: string;
  strategyKind: "regular" | "negative";
  negativeIntensityPercent: string;
}

export type PredictRacePlanFieldErrors = Partial<
  Record<
    "recentDistanceKm" | "recentTime" | "targetDistanceKm" | "negativeIntensityPercent",
    string
  >
>;

const toNumber = (text: string): number => Number.parseFloat(text.replace(",", "."));

export class PredictRacePlanQuery {
  constructor(private readonly riegelExponent: number = 1.06) {}

  execute(
    input: PredictRacePlanInput,
  ): Result<RacePredictionReadModel, PredictRacePlanFieldErrors> {
    const errors: PredictRacePlanFieldErrors = {};

    const recentDistance = Distance.of(toNumber(input.recentDistanceKm));
    if (!recentDistance.ok) errors.recentDistanceKm = recentDistance.error.message;

    const recentTime = Duration.parse(input.recentTime);
    if (!recentTime.ok) errors.recentTime = recentTime.error.message;

    const targetDistance = Distance.of(toNumber(input.targetDistanceKm));
    if (!targetDistance.ok) errors.targetDistanceKm = targetDistance.error.message;

    let strategy: RaceStrategy = RaceStrategy.regular();
    if (input.strategyKind === "negative") {
      const parsed = RaceStrategy.negative(toNumber(input.negativeIntensityPercent));
      if (!parsed.ok) errors.negativeIntensityPercent = parsed.error.message;
      else strategy = parsed.value;
    }

    if (
      !recentDistance.ok ||
      !recentTime.ok ||
      !targetDistance.ok ||
      Object.keys(errors).length > 0
    ) {
      return err(errors);
    }

    const targetDistanceKm = targetDistance.value,
      predictedTimeSeconds = riegelPredictor.predict(
        recentDistance.value,
        recentTime.value,
        targetDistanceKm,
        this.riegelExponent,
      ),
      avgPaceSeconds = predictedTimeSeconds / targetDistanceKm,
      trainingPaces = trainingPacesCalculator
        .compute(avgPaceSeconds)
        .map(trainingZonePaceToReadModel),
      plan = racePlanBuilder
        .build(targetDistanceKm, predictedTimeSeconds, strategy)
        .map(raceSegmentToReadModel);

    return ok({
      targetDistanceKm,
      predictedTimeSeconds,
      avgPaceSeconds,
      strategy,
      trainingPaces,
      plan,
    });
  }
}

// Anticorruption layer to convert internal RaceSegment to read model representation
const raceSegmentToReadModel = (s: RaceSegment) => ({
  km: s.km,
  isPartial: s.isPartial,
  paceSeconds: s.pace,
  cumulativeSeconds: s.cumulativeTime,
});

const trainingZonePaceToReadModel = (tp: TrainingZonePace) => ({
  zoneKey: tp.zone.key,
  label: tp.zone.label,
  hint: tp.zone.hint,
  paceSeconds: tp.pace,
});
