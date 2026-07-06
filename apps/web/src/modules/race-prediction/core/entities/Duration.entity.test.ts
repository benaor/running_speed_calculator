import { expect, test } from "bun:test";
import { Duration } from "./Duration.entity";

test("parses hh:mm:ss", () => {
  const r = Duration.parse("00:45:00");
  expect(r.ok).toBe(true);
  if (r.ok) expect(r.value).toBe(2700 as typeof r.value);
});

test("parses mm:ss", () => {
  const r = Duration.parse("45:00");
  expect(r.ok).toBe(true);
  if (r.ok) expect(r.value).toBe(2700 as typeof r.value);
});

test("rejects garbage and zero", () => {
  expect(Duration.parse("abc").ok).toBe(false);
  expect(Duration.parse("00:00:00").ok).toBe(false);
});
