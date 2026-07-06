import { expect, mock, test } from "bun:test";
import { renderHook } from "@modules/shared/infrastructure/ui/test-utils/renderHook";
import { act } from "@testing-library/react";
import { useRacePredictionViewModel } from "./useRacePrediction.viewModel";

test("calculate produces a result for the default valid form", () => {
  const { result } = renderHook(() => useRacePredictionViewModel());
  act(() => result.current.handlers.calculate());
  expect(result.current.state.result).not.toBeNull();
  expect(result.current.state.errors).toEqual({});
});

test("calculate surfaces field errors for bad input", () => {
  const { result } = renderHook(() => useRacePredictionViewModel());
  act(() => result.current.handlers.setRecentTime("nope"));
  act(() => result.current.handlers.calculate());
  expect(result.current.state.result).toBeNull();
  expect(result.current.state.errors.recentTime).toBeDefined();
});

test("downloadPdf delegates to the injected exporter", () => {
  const exportSpy = mock(() => {});
  const { result } = renderHook(() => useRacePredictionViewModel(), {
    dependencies: { raceRecapExporter: { export: exportSpy } },
  });
  act(() => result.current.handlers.downloadPdf());
  expect(exportSpy).toHaveBeenCalledTimes(1);
});
