import {
  type RaceStrategy as CoreStrategy,
  err,
  kilometers,
  ok,
  predictRacePlan,
  type RacePlanRow,
  type Result,
  type TrainingZonePace,
  time,
} from "core";
import { Distance } from "../../core/entities/Distance.entity";
import { RaceStrategy } from "../../core/entities/RaceStrategy.entity";
import { ZONE_HINTS } from "../../core/entities/TrainingZone.entity";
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

// User-facing copy for core's structured INVALID_TIME error.
const INVALID_TIME_LABEL = "Format attendu hh:mm:ss (ex. 00:45:00).";

const toNumber = (text: string): number => Number.parseFloat(text.replace(",", "."));

const toCoreStrategy = (strategy: RaceStrategy): CoreStrategy =>
  strategy.kind === "negative" ? "negativeSplit" : "steady";

export class PredictRacePlanQuery {
  execute(
    input: PredictRacePlanInput,
  ): Result<RacePredictionReadModel, PredictRacePlanFieldErrors> {
    const errors: PredictRacePlanFieldErrors = {};

    const recentDistance = Distance.of(toNumber(input.recentDistanceKm));
    if (!recentDistance.ok) errors.recentDistanceKm = recentDistance.error.message;

    const recentTime = time.parse(input.recentTime);
    if (!recentTime.ok) errors.recentTime = INVALID_TIME_LABEL;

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

    const prediction = predictRacePlan({
      recentDistance: kilometers(recentDistance.value),
      recentTime: recentTime.value,
      targetDistance: kilometers(targetDistance.value),
      strategy: toCoreStrategy(strategy),
      intensity: strategy.kind === "negative" ? strategy.intensityPercent : undefined,
    });

    return ok({
      strategy,
      avgPaceSeconds: prediction.avgPace,
      targetDistanceKm: targetDistance.value,
      predictedTimeSeconds: prediction.predictedTime,
      trainingPaces: prediction.trainingPaces.map(trainingZonePaceToReadModel),
      plan: prediction.rows.map(coreSegmentToReadModel),
    });
  }
}

// Anticorruption layer to convert core zones/segments to read model representation.
const trainingZonePaceToReadModel = (zonePace: TrainingZonePace) => ({
  zoneKey: zonePace.key,
  label: zonePace.label,
  hint: ZONE_HINTS[zonePace.key],
  paceSeconds: zonePace.secondsPerKm,
});

const coreSegmentToReadModel = (segment: RacePlanRow) => ({
  km: segment.km,
  // The only fractional segment is the final partial kilometre.
  isPartial: !Number.isInteger(segment.km),
  paceSeconds: segment.paceSecPerKm,
  cumulativeSeconds: segment.cumulativeTimeSec,
});
