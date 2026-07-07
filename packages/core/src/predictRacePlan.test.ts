import { describe, expect, test } from "bun:test";
import { kilometers } from "./kilometers";
import { predictRacePlan } from "./predictRacePlan";
import { seconds } from "./seconds";

// Reference effort: 10 km in 45:00 (2700 s) → entered pace 270 s/km.
const input = {
  recentDistance: kilometers(10),
  recentTime: seconds(2700),
  targetDistance: kilometers(21.1),
  strategy: "steady" as const,
};

describe("predictRacePlan", () => {
  test("predicts the target time with Riegel", () => {
    const prediction = predictRacePlan(input);
    expect(prediction.predictedTime).toBeCloseTo(5958, 0);
  });

  test("derives the average pace from the predicted time", () => {
    const prediction = predictRacePlan(input);
    expect(prediction.avgPace).toBeCloseTo(prediction.predictedTime / 21.1, 6);
  });

  test("derives training zones from the *entered* race pace, not the predicted one", () => {
    const prediction = predictRacePlan(input);
    const byKey = Object.fromEntries(
      prediction.trainingPaces.map((zone) => [zone.key, zone.secondsPerKm]),
    );
    // 270 s/km entered pace × zone coefficients
    expect(byKey.footing).toBeCloseTo(270 * 1.3, 6);
    expect(byKey.vma).toBeCloseTo(270 * 0.95, 6);
  });

  test("builds steady splits that sum to the predicted time", () => {
    const prediction = predictRacePlan(input);
    expect(prediction.rows).toHaveLength(22);
    for (const row of prediction.rows) {
      expect(row.paceSecPerKm).toBeCloseTo(prediction.avgPace, 6);
    }
    expect(prediction.rows.at(-1)?.cumulativeTimeSec).toBeCloseTo(prediction.predictedTime, 6);
  });

  test("applies the negative-split intensity (percent) to the splits", () => {
    const prediction = predictRacePlan({ ...input, strategy: "negativeSplit", intensity: 5 });
    const first = prediction.rows[0]?.paceSecPerKm ?? 0;
    const last = prediction.rows.at(-1)?.paceSecPerKm ?? 0;
    expect(first).toBeCloseTo(prediction.avgPace * 1.05, 6);
    expect(first).toBeGreaterThan(last);
  });
});
