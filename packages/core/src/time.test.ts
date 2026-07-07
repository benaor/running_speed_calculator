import { describe, expect, test } from "bun:test";
import { ok } from "./result";
import { seconds } from "./seconds";
import { time } from "./time";

describe("time.parse", () => {
  test("parses mm:ss", () => {
    expect(time.parse("45:00")).toEqual(ok(seconds(2700)));
  });

  test("parses hh:mm:ss", () => {
    expect(time.parse("1:39:18")).toEqual(ok(seconds(5958)));
  });

  test("parses zero-padded hh:mm:ss", () => {
    expect(time.parse("00:45:00")).toEqual(ok(seconds(2700)));
  });

  test("rejects garbage with a structured domain error", () => {
    const r = time.parse("abc");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("INVALID_TIME");
  });

  test("rejects a zero duration", () => {
    expect(time.parse("00:00").ok).toBe(false);
  });

  test("rejects out-of-range minutes/seconds", () => {
    expect(time.parse("99:99").ok).toBe(false);
  });
});

describe("time.format", () => {
  test("formats a sub-hour duration as m:ss", () => {
    expect(time.format(2700)).toBe("45:00");
  });

  test("formats an over-hour duration as h:mm:ss", () => {
    expect(time.format(5958)).toBe("1:39:18");
  });

  test("rounds to the nearest second", () => {
    expect(time.format(2700.4)).toBe("45:00");
  });
});

describe("time.parse / time.format round-trip", () => {
  test.each(["45:00", "1:39:18", "0:59", "2:03:04"])("round-trips %s", (text) => {
    const parsed = time.parse(text);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(time.format(parsed.value)).toBe(text);
  });
});
