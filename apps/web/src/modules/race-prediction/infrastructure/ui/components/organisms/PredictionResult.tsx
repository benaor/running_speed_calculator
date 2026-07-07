import type { PredictRacePlanInput } from "../../../../application/queries/PredictRacePlan.query";
import type { RacePredictionReadModel } from "../../../../application/readmodels/RacePrediction.readModel";
import { usePdfExport } from "../../viewModels/usePdfExport.viewModel";
import { RacePlanPanel } from "./RacePlanPanel";
import { ResultHero } from "./ResultHero";
import { TrainingPacesPanel } from "./TrainingPacesPanel";

type PredictionResultProps = {
  racePrediction: RacePredictionReadModel;
  form: PredictRacePlanInput;
};

export const PredictionResult = ({ racePrediction, form }: PredictionResultProps) => {
  const { downloadPdf, isLoading, error } = usePdfExport(form);

  return (
    <>
      <ResultHero
        targetDistanceKm={racePrediction.targetDistanceKm}
        predictedTimeSeconds={racePrediction.predictedTimeSeconds}
        avgPaceSeconds={racePrediction.avgPaceSeconds}
        strategy={racePrediction.strategy}
      />
      <TrainingPacesPanel trainingPaces={racePrediction.trainingPaces} />
      <RacePlanPanel plan={racePrediction.plan} strategy={racePrediction.strategy} />
      <button
        type="button"
        onClick={downloadPdf}
        disabled={isLoading}
        className="no-print flex h-12.5 w-full items-center justify-center gap-2.5 rounded-[14px] border-[1.5px] border-orange bg-white font-display text-[14.5px] font-extrabold text-[#d63a0f] hover:bg-[#fff3ee] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="text-base">⤓</span>
        {isLoading ? "Génération du PDF…" : "Télécharger le récap PDF"}
      </button>
      {error !== null && (
        <p className="no-print text-center text-[13px] font-semibold text-[#d63a0f]" role="alert">
          {error}
        </p>
      )}
    </>
  );
};
