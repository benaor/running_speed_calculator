import { useDependencies } from "@modules/shared/infrastructure/ui/hooks/useDependencies";
import type { RacePredictionReadModel } from "../../../application/readmodels/RacePrediction.readModel";

export const usePdfExport = (_racePrediction: RacePredictionReadModel) => {
  const { raceRecapExporter } = useDependencies();

  const downloadPdf = () => raceRecapExporter.export();

  return { downloadPdf };
};
