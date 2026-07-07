import { describe, expect, test } from "bun:test";
import { kilometers } from "./kilometers";
import { racePlanBuilder } from "./racePlanBuilder";
import { seconds } from "./seconds";

const sumSplitTimes = (rows: ReturnType<typeof racePlanBuilder.build>): number => {
  // cumulativeTimeSec of the last row is the total race time
  return rows.at(-1)?.cumulativeTimeSec ?? 0;
};

describe("racePlanBuilder structure", () => {
  test("21.1 km yields 22 rows with a fractional final segment", () => {
    const rows = racePlanBuilder.build({
      targetDistance: kilometers(21.1),
      predictedTime: seconds(5958),
      strategy: "steady",
    });
    expect(rows).toHaveLength(22);
    expect(rows.at(-1)?.km).toBeCloseTo(21.1, 3);
    // full kilometres are integers 1..21
    expect(rows[0]?.km).toBe(1);
    expect(rows[20]?.km).toBe(21);
  });

  test("steady plan holds an even pace everywhere", () => {
    const rows = racePlanBuilder.build({
      targetDistance: kilometers(10),
      predictedTime: seconds(2700),
      strategy: "steady",
    });
    const avg = 2700 / 10;
    for (const row of rows) {
      expect(row.paceSecPerKm).toBeCloseTo(avg, 6);
    }
  });

  test("negativeSplit runs the first half slower than the second", () => {
    const rows = racePlanBuilder.build({
      targetDistance: kilometers(10),
      predictedTime: seconds(2700),
      strategy: "negativeSplit",
      intensity: 5,
    });
    expect(rows[0]?.paceSecPerKm).toBeGreaterThan(rows.at(-1)?.paceSecPerKm ?? 0);
  });

  test("negativeSplit is a hard step: avg×(1+f) before D/2, avg×(1−f) after", () => {
    const rows = racePlanBuilder.build({
      targetDistance: kilometers(10),
      predictedTime: seconds(2700),
      strategy: "negativeSplit",
      intensity: 5,
    });
    // avg 270 s/km, f = 5% → 283.5 then 256.5
    for (const row of rows.slice(0, 5)) expect(row.paceSecPerKm).toBeCloseTo(283.5, 6);
    for (const row of rows.slice(5)) expect(row.paceSecPerKm).toBeCloseTo(256.5, 6);
  });

  test("a segment straddling the midpoint blends the two paces", () => {
    // 21.1 km → midpoint at 10.55, inside the 11th kilometre (10 → 11).
    const rows = racePlanBuilder.build({
      targetDistance: kilometers(21.1),
      predictedTime: seconds(6000),
      strategy: "negativeSplit",
      intensity: 10,
    });
    const avg = 6000 / 21.1;
    for (const row of rows.slice(0, 10)) expect(row.paceSecPerKm).toBeCloseTo(avg * 1.1, 6);
    const blended = 0.55 * avg * 1.1 + 0.45 * avg * 0.9;
    expect(rows[10]?.paceSecPerKm).toBeCloseTo(blended, 6);
    for (const row of rows.slice(11)) expect(row.paceSecPerKm).toBeCloseTo(avg * 0.9, 6);
  });
});

describe("INVARIANT: splits sum to the predicted time", () => {
  const distances = [10, 21.1, 42.2];
  const strategies = [
    { strategy: "steady" as const },
    { strategy: "negativeSplit" as const, intensity: 5 },
  ];

  for (const targetKm of distances) {
    for (const s of strategies) {
      test(`${targetKm} km / ${s.strategy}`, () => {
        const rows = racePlanBuilder.build({
          targetDistance: kilometers(targetKm),
          predictedTime: seconds(6000),
          ...s,
        });
        expect(sumSplitTimes(rows)).toBeCloseTo(6000, 6);
      });
    }
  }
});
