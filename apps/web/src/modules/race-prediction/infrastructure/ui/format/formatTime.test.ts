import { expect, test } from "bun:test";
import { formatClock, formatHero, formatPace } from "./formatTime";
import { computePaceBars } from "./paceBars";

test("formatPace pads seconds", () => {
  expect(formatPace(270)).toBe("4:30");
  expect(formatPace(305)).toBe("5:05");
});

test("formatHero uses hours only when >= 1h", () => {
  expect(formatHero(2700)).toBe("45:00");
  expect(formatHero(5990)).toBe("1h39:50");
});

test("formatClock uses colon separator", () => {
  expect(formatClock(5990)).toBe("1:39:50");
  expect(formatClock(2700)).toBe("45:00");
});

test("computePaceBars: fastest km is tallest and most opaque", () => {
  const bars = computePaceBars([300, 240]);
  expect(bars).toHaveLength(2);
  expect((bars[1]?.heightPercent ?? 0) > (bars[0]?.heightPercent ?? 0)).toBe(true);
});
