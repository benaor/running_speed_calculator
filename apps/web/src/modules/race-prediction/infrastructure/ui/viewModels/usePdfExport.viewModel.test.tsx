import { expect, mock, test } from "bun:test";
import { renderHook } from "@modules/shared/infrastructure/ui/test-utils/renderHook";
import { act } from "@testing-library/react";
import type { RacePredictionReadModel } from "../../../application/readmodels/RacePrediction.readModel";
import { RaceStrategy } from "../../../core/entities/RaceStrategy.entity";
import { usePdfExport } from "./usePdfExport.viewModel";

const aRacePrediction = (): RacePredictionReadModel => ({
  targetDistanceKm: 21.1,
  predictedTimeSeconds: 5958,
  avgPaceSeconds: 282,
  strategy: RaceStrategy.regular(),
  trainingPaces: [],
  plan: [],
});

test("downloadPdf delegates to the injected exporter", () => {
  const exportSpy = mock(() => {});
  const { result } = renderHook(() => usePdfExport(aRacePrediction()), {
    dependencies: { raceRecapExporter: { export: exportSpy } },
  });
  act(() => result.current.downloadPdf());
  expect(exportSpy).toHaveBeenCalledTimes(1);
});
