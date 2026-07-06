import type { Distance } from "../entities/Distance.entity";
import { Duration } from "../entities/Duration.entity";

// Riegel formula : T2 = T1 × (D2 / D1) ^ 1.06
export const riegelPredictor = {
  predict(
    recentDistance: Distance,
    recentTime: Duration,
    targetDistance: Distance,
    exponent: number,
  ): Duration {
    const predicted = recentTime * (targetDistance / recentDistance) ** exponent;
    return Duration.unsafe(predicted);
  },
};
