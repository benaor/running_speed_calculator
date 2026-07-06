import { expect, test } from "bun:test";
import { err, ok, type Result } from "./Result";

test("ok wraps a value", () => {
  const r: Result<number, string> = ok(3);
  expect(r).toEqual({ ok: true, value: 3 });
});

test("err wraps an error", () => {
  const r: Result<number, string> = err("bad");
  expect(r).toEqual({ ok: false, error: "bad" });
});
