import { expect, mock, test } from "bun:test";
import { renderHook } from "@modules/shared/infrastructure/ui/test-utils/renderHook";
import { act, waitFor } from "@testing-library/react";
import type { PredictRacePlanInput } from "../../../application/queries/PredictRacePlan.query";
import { usePdfExport } from "./usePdfExport.viewModel";

const aForm = (): PredictRacePlanInput => ({
  recentDistanceKm: "10",
  recentTime: "00:45:00",
  targetDistanceKm: "21.1",
  strategyKind: "regular",
  negativeIntensityPercent: "2",
});

test("downloadPdf delegates the raw form to the injected exporter", async () => {
  const exportSpy = mock(async (_form: PredictRacePlanInput) => {});
  const { result } = renderHook(() => usePdfExport(aForm()), {
    dependencies: { raceRecapExporter: { export: exportSpy } },
  });

  await act(async () => {
    await result.current.downloadPdf();
  });

  expect(exportSpy).toHaveBeenCalledTimes(1);
  expect(exportSpy.mock.calls[0]?.[0]).toEqual(aForm());
});

test("surfaces an error when the export fails", async () => {
  const { result } = renderHook(() => usePdfExport(aForm()), {
    dependencies: {
      raceRecapExporter: {
        export: async () => {
          throw new Error("boom");
        },
      },
    },
  });

  await act(async () => {
    await result.current.downloadPdf();
  });

  await waitFor(() => expect(result.current.error).not.toBeNull());
  expect(result.current.isLoading).toBe(false);
});
