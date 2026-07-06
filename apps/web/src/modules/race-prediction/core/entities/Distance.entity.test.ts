import { expect, test } from "bun:test";
import { Distance } from "./Distance.entity";

test("accepts a positive distance", () => {
  const r = Distance.of(10);
  expect(r.ok).toBe(true);
  if (r.ok) expect(r.value).toBe(10 as typeof r.value);
});

test("rejects zero and negatives", () => {
  expect(Distance.of(0).ok).toBe(false);
  expect(Distance.of(-3).ok).toBe(false);
});

test("rejects NaN", () => {
  expect(Distance.of(Number.NaN).ok).toBe(false);
});
