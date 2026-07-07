import { describe, expect, test } from "bun:test";
import { createApp } from "../../../../app";
import { createTestDependencies } from "../../../shared/infrastructure/config/dependencies/dependencies.test-env";

const validBody = {
  recentDistanceKm: 10,
  recentTimeSeconds: 2700,
  targetDistanceKm: 21.1,
  strategy: "steady",
};

const post = (body: unknown, deps = createTestDependencies()) =>
  createApp(deps).request("/api/race-plan/pdf", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

describe("POST /api/race-plan/pdf", () => {
  test("returns a PDF attachment for a valid body", async () => {
    const res = await post(validBody);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/pdf");
    expect(res.headers.get("content-disposition")).toBe('attachment; filename="race-plan.pdf"');
  });

  test("recomputes the plan server-side and hands it to the PDF exporter", async () => {
    const deps = createTestDependencies();
    await post(validBody, deps);
    expect(deps.racePlanPdfExporter.lastPlan?.predictedTimeSeconds).toBeCloseTo(5958, 0);
    expect(deps.racePlanPdfExporter.lastPlan?.splits).toHaveLength(22);
  });

  test("accepts a negative split with a bounded percentage intensity", async () => {
    const res = await post({ ...validBody, strategy: "negativeSplit", intensity: 10 });
    expect(res.status).toBe(200);
  });

  test("rejects non-positive numbers with 400", async () => {
    const res = await post({ ...validBody, recentDistanceKm: 0 });
    expect(res.status).toBe(400);
  });

  test("rejects an out-of-range intensity with 400", async () => {
    const res = await post({ ...validBody, strategy: "negativeSplit", intensity: 30 });
    expect(res.status).toBe(400);
  });

  test("rejects an unknown strategy with 400", async () => {
    const res = await post({ ...validBody, strategy: "sprint" });
    expect(res.status).toBe(400);
  });

  test("rejects a malformed body with 400", async () => {
    const res = await post({ recentDistanceKm: 10 });
    expect(res.status).toBe(400);
  });
});
