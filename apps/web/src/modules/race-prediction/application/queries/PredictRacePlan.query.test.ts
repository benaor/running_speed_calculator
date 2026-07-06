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
  // Riegel: 2700 * (21.1 / 10) ** 1.06
  expect(result.value.predictedTimeSeconds).toBeCloseTo(5958.036600442728, 6);
  expect(result.value.avgPaceSeconds).toBeCloseTo(282.37140286458424, 6);
  expect(result.value.strategy).toEqual({ kind: "regular" });
});

test("uses default Riegel exponent of 1.06 when none is provided", () => {
  const withDefault = new PredictRacePlanQuery().execute(validInput);
  const withExplicit = new PredictRacePlanQuery(1.06).execute(validInput);
  expect(withDefault.ok).toBe(true);
  expect(withExplicit.ok).toBe(true);
  if (!withDefault.ok || !withExplicit.ok) return;
  expect(withDefault.value.predictedTimeSeconds).toBe(withExplicit.value.predictedTimeSeconds);
});

test("passes the Riegel exponent through to the prediction", () => {
  const soft = new PredictRacePlanQuery(1.0).execute(validInput);
  const steep = new PredictRacePlanQuery(1.1).execute(validInput);
  expect(soft.ok).toBe(true);
  expect(steep.ok).toBe(true);
  if (!soft.ok || !steep.ok) return;
  // exponent 1.0 = linear scaling: 2700 * 2.11
  expect(soft.value.predictedTimeSeconds).toBeCloseTo(5697, 6);
  expect(steep.value.predictedTimeSeconds).toBeGreaterThan(soft.value.predictedTimeSeconds);
});

test("maps every training zone to the read model", () => {
  const result = new PredictRacePlanQuery(1.06).execute(validInput);
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  const zones = result.value.trainingPaces;
  expect(zones.map(({ zoneKey, label, hint }) => ({ zoneKey, label, hint }))).toEqual([
    { zoneKey: "footing", label: "Footing", hint: "récupération" },
    { zoneKey: "endurance", label: "Endurance", hint: "fondamentale" },
    { zoneKey: "seuil", label: "Seuil", hint: "tempo" },
    { zoneKey: "vma", label: "VMA", hint: "fractionné" },
  ]);
  // paces = avgPace (282.371...) × zone coefficient
  expect(zones[0]?.paceSeconds).toBeCloseTo(367.0828237239595, 6);
  expect(zones[1]?.paceSeconds).toBeCloseTo(338.845683437, 6);
  expect(zones[2]?.paceSeconds).toBeCloseTo(299.313687036, 6);
  expect(zones[3]?.paceSeconds).toBeCloseTo(268.252832721, 6);
});

test("maps race-plan segments to the read model with a final partial km", () => {
  const result = new PredictRacePlanQuery(1.06).execute(validInput);
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.value.plan).toHaveLength(22);
  expect(result.value.plan[0]).toEqual({
    km: 1,
    isPartial: false,
    paceSeconds: 282.37140286458424,
    cumulativeSeconds: 282.37140286458424,
  });
  const last = result.value.plan[21];
  expect(last?.km).toBe(21.1);
  expect(last?.isPartial).toBe(true);
  expect(last?.cumulativeSeconds).toBeCloseTo(5958.036600442728, 6);
});

test("parses comma decimal separators", () => {
  const result = new PredictRacePlanQuery(1.06).execute({
    ...validInput,
    targetDistanceKm: "10,5",
  });
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.value.targetDistanceKm).toBe(10.5);
});

test("applies a negative-split strategy so early km are slower than late km", () => {
  const result = new PredictRacePlanQuery(1.06).execute({
    ...validInput,
    targetDistanceKm: "10",
    strategyKind: "negative",
    negativeIntensityPercent: "10",
  });
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.value.strategy).toEqual({ kind: "negative", intensityPercent: 10 });
  expect(result.value.plan).toHaveLength(10);
  const first = result.value.plan[0]?.paceSeconds ?? 0;
  const last = result.value.plan[9]?.paceSeconds ?? 0;
  expect(first).toBeGreaterThan(last);
  // scaling preserves total predicted time (2700 for a 10km at target=recent)
  expect(result.value.plan[9]?.cumulativeSeconds).toBeCloseTo(2700, 6);
});

test("reports an invalid recent distance", () => {
  const result = new PredictRacePlanQuery().execute({ ...validInput, recentDistanceKm: "0" });
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.error.recentDistanceKm).toBeDefined();
});

test("reports an invalid recent time", () => {
  const result = new PredictRacePlanQuery().execute({ ...validInput, recentTime: "nope" });
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.error.recentTime).toBeDefined();
});

test("reports an invalid target distance", () => {
  const result = new PredictRacePlanQuery().execute({ ...validInput, targetDistanceKm: "0" });
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.error.targetDistanceKm).toBeDefined();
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

test("ignores an out-of-range intensity when the strategy is regular", () => {
  const result = new PredictRacePlanQuery().execute({
    ...validInput,
    strategyKind: "regular",
    negativeIntensityPercent: "999",
  });
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.value.strategy).toEqual({ kind: "regular" });
});
