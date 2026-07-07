import { kilometers, predictRacePlan, type RaceStrategy, seconds } from "core";
import type { RacePlanReadModel } from "../readmodels/RacePlan.readModel";

export interface BuildRacePlanInput {
  readonly recentDistanceKm: number;
  readonly recentTimeSeconds: number;
  readonly targetDistanceKm: number;
  readonly strategy: RaceStrategy;
  readonly intensity?: number;
}

/**
 * Recompute the full race plan server-side from the validated request.
 * Delegates the domain orchestration to core's shared `predictRacePlan`.
 */
export class BuildRacePlanQuery {
  execute(input: BuildRacePlanInput): RacePlanReadModel {
    const prediction = predictRacePlan({
      recentDistance: kilometers(input.recentDistanceKm),
      recentTime: seconds(input.recentTimeSeconds),
      targetDistance: kilometers(input.targetDistanceKm),
      strategy: input.strategy,
      intensity: input.intensity,
    });

    return {
      targetDistanceKm: input.targetDistanceKm,
      predictedTimeSeconds: prediction.predictedTime,
      avgPaceSeconds: prediction.avgPace,
      strategy: input.strategy,
      trainingPaces: prediction.trainingPaces.map((zone) => ({
        zone: zone.key,
        label: zone.label,
        secondsPerKm: zone.secondsPerKm,
      })),
      splits: prediction.rows.map((row) => ({
        km: row.km,
        paceSeconds: row.paceSecPerKm,
        cumulativeSeconds: row.cumulativeTimeSec,
      })),
    };
  }
}
