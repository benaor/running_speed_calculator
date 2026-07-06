import { useMemo, useState } from "react";
import { PredictRacePlanQuery } from "../../../application/queries/PredictRacePlan.query";
import type { RacePredictionReadModel } from "../../../application/readmodels/RacePrediction.readModel";
import { usePredictionForm } from "../components/organisms/PredictionForm/usePredictionForm";

export const useRacePredictionViewModel = () => {
  const { form, errors, setErrors, ...fieldSetters } = usePredictionForm();

  const [result, setResult] = useState<RacePredictionReadModel | null>(null);

  const predictRacePlan = useMemo(() => new PredictRacePlanQuery(), []);

  const calculate = () => {
    const result = predictRacePlan.execute(form);
    if (result.ok) {
      setErrors({});
      setResult(result.value);
    } else {
      setErrors(result.error);
      setResult(null);
    }
  };

  return {
    state: { form, errors, result },
    handlers: {
      ...fieldSetters,
      calculate,
    },
  };
};
