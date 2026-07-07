import type { Kilometers } from "./kilometers";
import { type Pace, pace } from "./pace";
import { type Seconds, seconds } from "./seconds";

export type RaceStrategy = "steady" | "negativeSplit";

export interface RacePlanInput {
  readonly targetDistance: Kilometers;
  readonly predictedTime: Seconds;
  readonly strategy: RaceStrategy;
  /** Negative-split intensity as a percentage (0..25). Ignored when steady. */
  readonly intensity?: number;
}

export interface RacePlanRow {
  /** Cumulative distance at the end of this segment (integer km, or the fractional finish). */
  readonly km: number;
  readonly paceSecPerKm: Pace;
  readonly cumulativeTimeSec: Seconds;
}

interface Segment {
  dist: number;
  end: number;
}

/**
 * Build a per-kilometre race plan.
 *
 * The target distance is cut into full 1 km segments plus, when the distance is
 * fractional (e.g. 21.1 → a final 0.1 km segment), a partial final segment.
 *
 * Pacing model (per the spec):
 *  - "steady": the average pace on every segment.
 *  - "negativeSplit": a hard step at half distance — avg×(1+f) over the first
 *    half, avg×(1−f) over the second, where f = intensity/100. A segment that
 *    straddles D/2 blends the two paces proportionally to the distance covered
 *    on each side.
 *
 * The halves offset each other exactly, so the split times add up to
 * `predictedTime` by construction.
 */
export const racePlanBuilder = {
  build(input: RacePlanInput): RacePlanRow[] {
    const distance = input.targetDistance;
    const avgPace = input.predictedTime / distance;

    // epsilon tolerances absorb float error when splitting a fractional target
    // distance (e.g. 21.1) into full + final partial km.
    const full = Math.floor(distance + 1e-9);
    const partial = Number((distance - full).toFixed(4));

    const segments: Segment[] = [];
    for (let i = 1; i <= full; i++) segments.push({ dist: 1, end: i });
    if (partial > 0.001) segments.push({ dist: partial, end: Number(distance.toFixed(3)) });

    const f = input.strategy === "negativeSplit" ? (input.intensity ?? 0) / 100 : 0;
    const half = distance / 2;
    const slowPace = avgPace * (1 + f);
    const fastPace = avgPace * (1 - f);

    let cumDist = 0;
    let cum = 0;
    return segments.map((s) => {
      const start = cumDist;
      cumDist += s.dist;
      const slowDist = Math.max(0, Math.min(cumDist, half) - start);
      const timeSec = slowDist * slowPace + (s.dist - slowDist) * fastPace;
      cum += timeSec;
      return {
        km: s.end,
        paceSecPerKm: pace(timeSec / s.dist),
        cumulativeTimeSec: seconds(cum),
      };
    });
  },
};
