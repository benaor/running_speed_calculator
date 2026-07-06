import type { Distance } from "../entities/Distance.entity";
import { Duration } from "../entities/Duration.entity";
import { Pace } from "../entities/Pace.entity";
import type { RaceStrategy } from "../entities/RaceStrategy.entity";

export interface RaceSegment {
  km: number;
  distanceKm: number;
  pace: Pace;
  cumulativeTime: Duration;
  isPartial: boolean;
}

interface PlainSegment {
  dist: number;
  end: number;
  isPartial: boolean;
}

export const racePlanBuilder = {
  build(targetDistance: Distance, predictedTime: Duration, strategy: RaceStrategy): RaceSegment[] {
    const dT: number = targetDistance;
    const avgPace = predictedTime / dT;

    // epsilon tolerances absorb float error when splitting a fractional target distance (e.g. 21.1) into full + final partial km
    const full = Math.floor(dT + 1e-9);
    const partial = Number((dT - full).toFixed(4));

    const segs: PlainSegment[] = [];
    for (let i = 1; i <= full; i++) segs.push({ dist: 1, end: i, isPartial: false });
    if (partial > 0.001) segs.push({ dist: partial, end: Number(dT.toFixed(3)), isPartial: true });

    const spread = strategy.kind === "negative" ? strategy.intensityPercent / 100 : 0;

    let cumDist = 0;
    const raw: number[] = [];
    for (const s of segs) {
      const mid = (cumDist + s.dist / 2) / dT;
      raw.push(avgPace * (1 + spread * (1 - 2 * mid)));
      cumDist += s.dist;
    }
    const rawTotal = raw.reduce((acc, p, i) => acc + p * (segs[i]?.dist ?? 0), 0);
    const scale = rawTotal > 0 ? predictedTime / rawTotal : 1;

    let cum = 0;
    const plan: RaceSegment[] = [];
    segs.forEach((s, i) => {
      const p = (raw[i] ?? 0) * scale;
      cum += p * s.dist;
      plan.push({
        km: s.end,
        distanceKm: s.dist,
        pace: Pace.unsafe(p),
        cumulativeTime: Duration.unsafe(cum),
        isPartial: s.isPartial,
      });
    });

    return plan;
  },
};
