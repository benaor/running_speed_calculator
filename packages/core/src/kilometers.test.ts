import { describe, expect, test } from "bun:test";
import { kilometers } from "./kilometers";

describe("kilometers", () => {
  test("accepts a positive number", () => {
    expect(Number(kilometers(21.1))).toBe(21.1);
  });

  test("rejects zero and negatives", () => {
    expect(() => kilometers(0)).toThrow();
    expect(() => kilometers(-5)).toThrow();
  });
});
