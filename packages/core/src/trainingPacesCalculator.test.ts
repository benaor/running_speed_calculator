import { describe, expect, test } from "bun:test";
import { pace } from "./pace";
import { TRAINING_ZONES, trainingPacesCalculator } from "./trainingPacesCalculator";

describe("TRAINING_ZONES", () => {
  test("defines the canonical zone vocabulary in order", () => {
    expect(TRAINING_ZONES.map((zone) => zone.key)).toEqual([
      "footing",
      "endurance",
      "seuil",
      "vma",
    ]);
    expect(TRAINING_ZONES.map((zone) => zone.label)).toEqual([
      "Footing",
      "Endurance",
      "Seuil",
      "VMA",
    ]);
  });
});

describe("trainingPacesCalculator", () => {
  test("derives zone paces from the entered race pace, keyed and labelled", () => {
    const zones = trainingPacesCalculator.compute(pace(270));
    expect(zones.map((zone) => zone.key)).toEqual(["footing", "endurance", "seuil", "vma"]);
    const byKey = Object.fromEntries(zones.map((zone) => [zone.key, zone.secondsPerKm]));
    expect(byKey.footing).toBeCloseTo(351, 6); // ×1.30
    expect(byKey.endurance).toBeCloseTo(324, 6); // ×1.20
    expect(byKey.seuil).toBeCloseTo(286.2, 6); // ×1.06
    expect(byKey.vma).toBeCloseTo(256.5, 6); // ×0.95
  });

  test("carries the canonical label on each row", () => {
    const zones = trainingPacesCalculator.compute(pace(300));
    expect(zones[0]?.label).toBe("Footing");
    expect(zones[3]?.label).toBe("VMA");
  });
});
