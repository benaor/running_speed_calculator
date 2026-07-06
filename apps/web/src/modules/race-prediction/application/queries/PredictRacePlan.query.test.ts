import { expect, test } from "bun:test";
import { PredictRacePlanQuery } from "./PredictRacePlan.query";

const validInput = {
  recentDistanceKm: "10",
  recentTime: "00:45:00",
  targetDistanceKm: "21.1",
  strategyKind: "regular" as const,
  negativeIntensityPercent: "2",
};

test("returns a ReadModel for valid input", () => {
  const result = new PredictRacePlanQuery(1.06).execute(validInput);
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.value.targetDistanceKm).toBe(21.1);
  expect(Math.round(result.value.predictedTimeSeconds)).toBe(5958);
  expect(result.value.trainingPaces).toHaveLength(4);
  expect(result.value.plan.length).toBe(22);
});

test("aggregates field errors", () => {
  const result = new PredictRacePlanQuery().execute({
    ...validInput,
    recentDistanceKm: "0",
    recentTime: "nope",
  });
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.error.recentDistanceKm).toBeDefined();
  expect(result.error.recentTime).toBeDefined();
  expect(result.error.targetDistanceKm).toBeUndefined();
});

test("validates negative-split intensity only when negative", () => {
  const result = new PredictRacePlanQuery().execute({
    ...validInput,
    strategyKind: "negative",
    negativeIntensityPercent: "40",
  });
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.error.negativeIntensityPercent).toBeDefined();
});
