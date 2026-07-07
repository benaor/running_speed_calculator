import { describe, expect, test } from "bun:test";
import { seconds } from "./seconds";

describe("seconds", () => {
  test("accepts a positive number", () => {
    expect(Number(seconds(270))).toBe(270);
  });

  test("rejects zero and negatives", () => {
    expect(() => seconds(0)).toThrow();
    expect(() => seconds(-1)).toThrow();
  });

  test("rejects non-finite values", () => {
    expect(() => seconds(Number.NaN)).toThrow();
    expect(() => seconds(Number.POSITIVE_INFINITY)).toThrow();
  });
});
