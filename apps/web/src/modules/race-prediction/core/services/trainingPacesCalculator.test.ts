import { expect, test } from "bun:test";
import { trainingPacesCalculator } from "./trainingPacesCalculator";

test("applies a pace coefficient per zone to the race pace", () => {
  const racePaceSeconds = 300; // 5:00 /km
  const paces = trainingPacesCalculator.compute(racePaceSeconds);
  expect(paces).toHaveLength(4);

  // seuil coefficient is 1.06 -> slightly slower than race pace
  const seuil = paces.find((p) => p.zone.key === "seuil");
  expect(Number(seuil?.pace)).toBe(318); // 300 * 1.06

  // footing (1.30) is slower (larger s/km) than vma (0.95)
  const footing = paces.find((p) => p.zone.key === "footing");
  const vma = paces.find((p) => p.zone.key === "vma");
  expect(Number(footing?.pace)).toBe(390); // 300 * 1.30
  expect(Number(vma?.pace)).toBe(285); // 300 * 0.95
  expect((footing?.pace ?? 0) > (vma?.pace ?? 0)).toBe(true);
});
