import { expect, mock, test } from "bun:test";
import { render } from "@modules/shared/infrastructure/ui/test-utils/render";
import { fireEvent, screen } from "@testing-library/react";
import type { RacePredictionReadModel } from "../../../../application/readmodels/RacePrediction.readModel";
import { RaceStrategy } from "../../../../core/entities/RaceStrategy.entity";
import { PredictionResult } from "./PredictionResult";

const aRacePrediction = (): RacePredictionReadModel => ({
  targetDistanceKm: 21.1,
  predictedTimeSeconds: 5958,
  avgPaceSeconds: 282,
  strategy: RaceStrategy.regular(),
  trainingPaces: [],
  plan: [],
});

test("renders the training paces panel and a PDF download button", () => {
  render(<PredictionResult racePrediction={aRacePrediction()} />);
  expect(screen.getByText(/Allures d'entraînement/)).toBeDefined();
  expect(screen.getByRole("button", { name: /Télécharger le récap PDF/ })).toBeDefined();
});

test("clicking the button delegates to the injected exporter", () => {
  const exportSpy = mock(() => {});
  render(<PredictionResult racePrediction={aRacePrediction()} />, {
    dependencies: { raceRecapExporter: { export: exportSpy } },
  });
  fireEvent.click(screen.getByRole("button", { name: /Télécharger le récap PDF/ }));
  expect(exportSpy).toHaveBeenCalledTimes(1);
});
