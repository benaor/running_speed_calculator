import { useState } from "react";
import {
  type PredictRacePlanInput,
  PredictRacePlanQuery,
} from "../../../application/queries/PredictRacePlan.query";
import type { RacePredictionReadModel } from "../../../application/readmodels/RacePrediction.readModel";
import { usePredictionForm } from "../components/organisms/PredictionForm/usePredictionForm";

interface Submission {
  result: RacePredictionReadModel;
  form: PredictRacePlanInput;
}

export const useRacePredictionViewModel = () => {
  const { form, errors, setErrors, ...fieldSetters } = usePredictionForm();
  const [submission, setSubmission] = useState<Submission | null>(null);

  const predictRacePlan = new PredictRacePlanQuery();

  const calculate = () => {
    const result = predictRacePlan.execute(form);
    if (result.ok) {
      setErrors({});
      setSubmission({ result: result.value, form: { ...form } });
    } else {
      setErrors(result.error);
      setSubmission(null);
    }
  };

  return {
    state: { form, errors, submission },
    handlers: {
      ...fieldSetters,
      calculate,
    },
  };
};
