import { describe, expect, test } from "bun:test";
import { pace } from "./pace";

describe("pace", () => {
  test("accepts a positive number", () => {
    expect(Number(pace(300))).toBe(300);
  });

  test("rejects zero and negatives", () => {
    expect(() => pace(0)).toThrow();
    expect(() => pace(-1)).toThrow();
  });
});
