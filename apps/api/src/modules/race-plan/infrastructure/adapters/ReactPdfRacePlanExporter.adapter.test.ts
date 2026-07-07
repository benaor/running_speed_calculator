import { describe, expect, test } from "bun:test";
import { BuildRacePlanQuery } from "../../application/queries/BuildRacePlan.query";
import { ReactPdfRacePlanExporter } from "./ReactPdfRacePlanExporter.adapter";

describe("ReactPdfRacePlanExporter", () => {
  test("produces a valid PDF from a race plan", async () => {
    const plan = new BuildRacePlanQuery().execute({
      recentDistanceKm: 10,
      recentTimeSeconds: 2700,
      targetDistanceKm: 21.1,
      strategy: "negativeSplit",
      intensity: 10,
    });

    const pdf = await new ReactPdfRacePlanExporter().exportPdf(plan);

    expect(pdf.length).toBeGreaterThan(1000);
    expect(new TextDecoder().decode(pdf.subarray(0, 5))).toBe("%PDF-");
  });
});
