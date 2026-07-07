import { describe, expect, test } from "bun:test";
import { kilometers } from "./kilometers";
import { riegelPredictor } from "./riegelPredictor";
import { seconds } from "./seconds";

const predict = riegelPredictor.predict;
const ref = (km: number, sec: number) => ({ distance: kilometers(km), time: seconds(sec) });

describe("riegelPredictor", () => {
  test("predicts a half-marathon from a 10 km reference", () => {
    // 2700s over 10km → 21.1km ≈ 1h39:18
    expect(predict(ref(10, 2700), kilometers(21.1))).toBeCloseTo(5958, 0);
  });

  test("returns the same time for the same distance", () => {
    expect(predict(ref(10, 2700), kilometers(10))).toBeCloseTo(2700, 6);
  });

  test("accepts a custom exponent, defaulting to 1.06", () => {
    // exponent 1.0 = linear scaling: 2700 × 2.11
    expect(predict(ref(10, 2700), kilometers(21.1), { exponent: 1.0 })).toBeCloseTo(5697, 6);
    // a steeper exponent predicts a slower time
    expect(predict(ref(10, 2700), kilometers(21.1), { exponent: 1.1 })).toBeGreaterThan(
      predict(ref(10, 2700), kilometers(21.1), { exponent: 1.0 }),
    );
    // omitting the exponent matches passing 1.06 explicitly
    expect(predict(ref(10, 2700), kilometers(21.1))).toBe(
      predict(ref(10, 2700), kilometers(21.1), { exponent: 1.06 }),
    );
  });
});
