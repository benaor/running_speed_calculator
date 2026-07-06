import { expect, test } from "bun:test";
import { Distance } from "../entities/Distance.entity";
import { Duration } from "../entities/Duration.entity";
import { riegelPredictor } from "./riegelPredictor";

test("predicts half-marathon from a 10k in 45:00 (exp 1.06)", () => {
  const predicted = riegelPredictor.predict(
    Distance.unsafe(10),
    Duration.unsafe(2700),
    Distance.unsafe(21.1),
    1.06,
  );
  // 2700 * (21.1/10)^1.06 ≈ 5958.0 s
  expect(Math.round(predicted)).toBe(5958);
});
