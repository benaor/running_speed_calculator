import { expect, test } from "bun:test";
import { renderHook } from "@modules/shared/infrastructure/ui/test-utils/renderHook";
import { act } from "@testing-library/react";
import { useRacePredictionViewModel } from "./useRacePrediction.viewModel";

test("calculate produces a result for the default valid form", () => {
  const { result } = renderHook(() => useRacePredictionViewModel());
  act(() => result.current.handlers.calculate());
  expect(result.current.state.submission).not.toBeNull();
  expect(result.current.state.errors).toEqual({});
});

test("calculate surfaces field errors for bad input", () => {
  const { result } = renderHook(() => useRacePredictionViewModel());
  act(() => result.current.handlers.setRecentTime("nope"));
  act(() => result.current.handlers.calculate());
  expect(result.current.state.submission).toBeNull();
  expect(result.current.state.errors.recentTime).toBeDefined();
});

test("submission keeps the form snapshot of the last calculation", () => {
  const { result } = renderHook(() => useRacePredictionViewModel());
  act(() => result.current.handlers.calculate());
  const submitted = result.current.state.submission?.form;
  expect(submitted).toBeDefined();

  // Editing the form after calculating must not touch the displayed submission.
  act(() => result.current.handlers.setRecentDistanceKm("42.2"));
  expect(result.current.state.form.recentDistanceKm).toBe("42.2");
  expect(result.current.state.submission?.form).toEqual(submitted);
});
