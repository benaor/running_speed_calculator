import type { RacePredictionReadModel } from "../../../../application/readmodels/RacePrediction.readModel";
import { usePdfExport } from "../../viewModels/usePdfExport.viewModel";
import { RacePlanPanel } from "./RacePlanPanel";
import { ResultHero } from "./ResultHero";
import { TrainingPacesPanel } from "./TrainingPacesPanel";

type PredictionResultProps = {
  racePrediction: RacePredictionReadModel;
};

export const PredictionResult = ({ racePrediction }: PredictionResultProps) => {
  const { downloadPdf } = usePdfExport(racePrediction);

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
        className="no-print flex h-12.5 w-full items-center justify-center gap-2.5 rounded-[14px] border-[1.5px] border-orange bg-white font-display text-[14.5px] font-extrabold text-[#d63a0f] hover:bg-[#fff3ee]"
      >
        <span className="text-base">⤓</span> Télécharger le récap PDF
      </button>
    </>
  );
};
