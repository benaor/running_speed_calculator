import { useState } from "react";
import type {
  PredictRacePlanFieldErrors,
  PredictRacePlanInput,
} from "../../../../../application/queries/PredictRacePlan.query";

const INITIAL_FORM: PredictRacePlanInput = {
  recentDistanceKm: "10",
  recentTime: "00:45:00",
  targetDistanceKm: "21.1",
  strategyKind: "regular",
  negativeIntensityPercent: "2",
};

/**
 * Owns the prediction form's UI state: field values and field errors.
 * Pure React — knows nothing about the application layer or ports.
 * The ViewModel drives validation by pushing errors via `setErrors`.
 */
export const usePredictionForm = () => {
  const [form, setForm] = useState<PredictRacePlanInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<PredictRacePlanFieldErrors>({});

  const patch = (partial: Partial<PredictRacePlanInput>) =>
    setForm((current) => ({ ...current, ...partial }));

  return {
    form,
    errors,
    setErrors,
    setRecentDistanceKm: (recentDistanceKm: string) => patch({ recentDistanceKm }),
    setRecentTime: (recentTime: string) => patch({ recentTime }),
    setTargetDistanceKm: (targetDistanceKm: string) => patch({ targetDistanceKm }),
    setStrategy: (strategyKind: PredictRacePlanInput["strategyKind"]) => patch({ strategyKind }),
    setNegativeIntensity: (negativeIntensityPercent: string) => patch({ negativeIntensityPercent }),
  };
};
