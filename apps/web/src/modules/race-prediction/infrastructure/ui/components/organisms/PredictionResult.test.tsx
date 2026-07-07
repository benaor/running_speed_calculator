import { expect, mock, test } from "bun:test";
import { render } from "@modules/shared/infrastructure/ui/test-utils/render";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import type { PredictRacePlanInput } from "../../../../application/queries/PredictRacePlan.query";
import type { RacePredictionReadModel } from "../../../../application/readmodels/RacePrediction.readModel";
import { RaceStrategy } from "../../../../core/entities/RaceStrategy.entity";
import { PredictionResult } from "./PredictionResult";

const aForm = (): PredictRacePlanInput => ({
  recentDistanceKm: "10",
  recentTime: "00:45:00",
  targetDistanceKm: "21.1",
  strategyKind: "regular",
  negativeIntensityPercent: "2",
});

const aRacePrediction = (): RacePredictionReadModel => ({
  targetDistanceKm: 21.1,
  predictedTimeSeconds: 5958,
  avgPaceSeconds: 282,
  strategy: RaceStrategy.regular(),
  trainingPaces: [],
  plan: [],
});

test("renders the training paces panel and a PDF download button", () => {
  render(<PredictionResult racePrediction={aRacePrediction()} form={aForm()} />);
  expect(screen.getByText(/Allures d'entraînement/)).toBeDefined();
  expect(screen.getByRole("button", { name: /Télécharger le récap PDF/ })).toBeDefined();
});

test("clicking the button delegates the raw form to the injected exporter", async () => {
  const exportSpy = mock(async (_form: PredictRacePlanInput) => {});
  render(<PredictionResult racePrediction={aRacePrediction()} form={aForm()} />, {
    dependencies: { raceRecapExporter: { export: exportSpy } },
  });
  fireEvent.click(screen.getByRole("button", { name: /Télécharger le récap PDF/ }));
  await waitFor(() => expect(exportSpy).toHaveBeenCalledTimes(1));
  expect(exportSpy.mock.calls[0]?.[0]).toEqual(aForm());
});

test("shows an error message when the export fails", async () => {
  render(<PredictionResult racePrediction={aRacePrediction()} form={aForm()} />, {
    dependencies: {
      raceRecapExporter: {
        export: async () => {
          throw new Error("boom");
        },
      },
    },
  });
  fireEvent.click(screen.getByRole("button", { name: /Télécharger le récap PDF/ }));
  await waitFor(() => expect(screen.getByText(/échoué/)).toBeDefined());
});
