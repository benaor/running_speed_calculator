import { describe, expect, test } from "bun:test";
import { BuildRacePlanQuery } from "./BuildRacePlan.query";

const query = new BuildRacePlanQuery();

const baseInput = {
  recentDistanceKm: 10,
  recentTimeSeconds: 2700,
  targetDistanceKm: 21.1,
  strategy: "steady" as const,
};

describe("BuildRacePlanQuery", () => {
  test("predicts the target time via Riegel", () => {
    const plan = query.execute(baseInput);
    expect(plan.predictedTimeSeconds).toBeCloseTo(5958, 0);
  });

  test("exposes the average pace of the predicted race", () => {
    const plan = query.execute(baseInput);
    expect(plan.avgPaceSeconds).toBeCloseTo(plan.predictedTimeSeconds / 21.1, 6);
  });

  test("derives the four training zones from the ENTERED race pace", () => {
    const plan = query.execute(baseInput);
    // entered pace = 2700 / 10 = 270 s/km → 351 / 324 / 286.2 / 256.5
    expect(plan.trainingPaces).toHaveLength(4);
    const byZone = Object.fromEntries(plan.trainingPaces.map((z) => [z.zone, z.secondsPerKm]));
    expect(byZone.footing).toBeCloseTo(351, 3);
    expect(byZone.endurance).toBeCloseTo(324, 3);
    expect(byZone.seuil).toBeCloseTo(286.2, 3);
    expect(byZone.vma).toBeCloseTo(256.5, 3);
  });

  test("builds splits whose cumulative time matches the prediction", () => {
    const plan = query.execute(baseInput);
    expect(plan.splits).toHaveLength(22);
    expect(plan.splits.at(-1)?.km).toBeCloseTo(21.1, 3);
    expect(plan.splits.at(-1)?.cumulativeSeconds).toBeCloseTo(plan.predictedTimeSeconds, 3);
  });

  test("applies the percentage intensity (0..25) to a negative split", () => {
    const plan = query.execute({
      ...baseInput,
      strategy: "negativeSplit",
      intensity: 10,
    });
    const first = plan.splits[0]?.paceSeconds ?? 0;
    const last = plan.splits.at(-1)?.paceSeconds ?? 0;
    expect(first).toBeCloseTo(plan.avgPaceSeconds * 1.1, 6);
    expect(first).toBeGreaterThan(last);
    // invariant preserved
    expect(plan.splits.at(-1)?.cumulativeSeconds).toBeCloseTo(plan.predictedTimeSeconds, 3);
  });
});
