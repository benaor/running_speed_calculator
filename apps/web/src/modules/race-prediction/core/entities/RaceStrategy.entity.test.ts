import { expect, test } from "bun:test";
import { RaceStrategy } from "./RaceStrategy.entity";

test("regular strategy", () => {
  expect(RaceStrategy.regular()).toEqual({ kind: "regular" });
});

test("negative accepts 0..25", () => {
  const r = RaceStrategy.negative(2);
  expect(r.ok).toBe(true);
  if (r.ok) expect(r.value).toEqual({ kind: "negative", intensityPercent: 2 });
});

test("negative rejects out of range", () => {
  expect(RaceStrategy.negative(-1).ok).toBe(false);
  expect(RaceStrategy.negative(26).ok).toBe(false);
});
