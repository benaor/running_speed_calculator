import { expect, test } from "bun:test";
import { renderHook } from "@modules/shared/infrastructure/ui/test-utils/renderHook";
import { act } from "@testing-library/react";
import { usePredictionForm } from "./usePredictionForm";

test("starts with sensible default field values and no errors", () => {
  const { result } = renderHook(() => usePredictionForm());
  expect(result.current.form.recentDistanceKm).toBe("10");
  expect(result.current.form.strategyKind).toBe("regular");
  expect(result.current.errors).toEqual({});
});

test("setters patch a single field without touching the others", () => {
  const { result } = renderHook(() => usePredictionForm());
  act(() => result.current.setTargetDistanceKm("42.2"));
  expect(result.current.form.targetDistanceKm).toBe("42.2");
  expect(result.current.form.recentDistanceKm).toBe("10");
});

test("setErrors lets the caller push validation errors onto the form", () => {
  const { result } = renderHook(() => usePredictionForm());
  act(() => result.current.setErrors({ recentTime: "invalid" }));
  expect(result.current.errors.recentTime).toBe("invalid");
});
