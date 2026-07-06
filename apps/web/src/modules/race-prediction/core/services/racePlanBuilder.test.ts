import { describe, expect, test } from "bun:test";
import { Distance } from "../entities/Distance.entity";
import { Duration } from "../entities/Duration.entity";
import { RaceStrategy } from "../entities/RaceStrategy.entity";
import { racePlanBuilder } from "./racePlanBuilder";

describe("regular plan", () => {
  test("full + partial segment, uniform pace, exact total", () => {
    const plan = racePlanBuilder.build(
      Distance.unsafe(21.1),
      Duration.unsafe(6000),
      RaceStrategy.regular(),
    );
    expect(plan).toHaveLength(22); // 21 full km + 1 partial
    const last = plan[plan.length - 1];
    expect(last?.isPartial).toBe(true);
    expect(Math.round(last?.cumulativeTime ?? 0)).toBe(6000); // Σ = predicted
    // uniform: all full-km paces equal
    const firstPace = plan[0]?.pace ?? 0;
    expect(Math.abs((plan[1]?.pace ?? 0) - firstPace)).toBeLessThan(1e-6);
  });

  test("integer distance (5k) has no partial segment", () => {
    const plan = racePlanBuilder.build(
      Distance.unsafe(5),
      Duration.unsafe(1500),
      RaceStrategy.regular(),
    );
    expect(plan).toHaveLength(5); // 5 full km, no partial
    expect(plan.every((s) => !s.isPartial)).toBe(true);
    expect(Math.round(plan[plan.length - 1]?.cumulativeTime ?? 0)).toBe(1500);
  });

  test("marathon (42.195) splits into full + fractional partial", () => {
    const plan = racePlanBuilder.build(
      Distance.unsafe(42.195),
      Duration.unsafe(12600),
      RaceStrategy.regular(),
    );
    expect(plan).toHaveLength(43); // 42 full km + 1 partial
    const last = plan[plan.length - 1];
    expect(last?.isPartial).toBe(true);
    expect(last?.distanceKm ?? 0).toBeCloseTo(0.195, 4);
    expect(Math.round(last?.cumulativeTime ?? 0)).toBe(12600); // Σ = predicted
  });

  test("sub-kilometer distance is a single partial segment", () => {
    const plan = racePlanBuilder.build(
      Distance.unsafe(0.5),
      Duration.unsafe(120),
      RaceStrategy.regular(),
    );
    expect(plan).toHaveLength(1); // no full km, just the partial
    expect(plan[0]?.isPartial).toBe(true);
    expect(plan[0]?.distanceKm ?? 0).toBeCloseTo(0.5, 4);
    expect(Math.round(plan[0]?.cumulativeTime ?? 0)).toBe(120);
  });
});

describe("negative split", () => {
  test("second half faster than first, total preserved", () => {
    const strategy = RaceStrategy.negative(4);
    if (!strategy.ok) throw new Error("bad fixture");
    const plan = racePlanBuilder.build(Distance.unsafe(10), Duration.unsafe(3000), strategy.value);
    const last = plan[plan.length - 1];
    expect(Math.round(last?.cumulativeTime ?? 0)).toBe(3000);
    expect((plan[0]?.pace ?? 0) > (plan[plan.length - 1]?.pace ?? 0)).toBe(true); // km1 slower than last
  });

  test("total preserved on a fractional distance (half marathon)", () => {
    const strategy = RaceStrategy.negative(4);
    if (!strategy.ok) throw new Error("bad fixture");
    const plan = racePlanBuilder.build(
      Distance.unsafe(21.1),
      Duration.unsafe(6000),
      strategy.value,
    );
    const last = plan[plan.length - 1];
    expect(Math.round(last?.cumulativeTime ?? 0)).toBe(6000);
    // first full km slower than last full km (ignore the trailing partial)
    const lastFull = plan.filter((s) => !s.isPartial).at(-1);
    expect((plan[0]?.pace ?? 0) > (lastFull?.pace ?? 0)).toBe(true);
  });
});
