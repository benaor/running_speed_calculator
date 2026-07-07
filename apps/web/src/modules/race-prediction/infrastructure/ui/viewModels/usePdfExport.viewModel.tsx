import { useDependencies } from "@modules/shared/infrastructure/ui/hooks/useDependencies";
import { useState } from "react";
import type { PredictRacePlanInput } from "../../../application/queries/PredictRacePlan.query";

/**
 * Drives the server-side PDF export: delegates the raw form to the injected
 * exporter and owns the loading/error state of that single fetch.
 */
export const usePdfExport = (form: PredictRacePlanInput) => {
  const { raceRecapExporter } = useDependencies();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const downloadPdf = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await raceRecapExporter.export(form);
    } catch {
      setError("Le téléchargement du PDF a échoué. Réessayez.");
    }

    setIsLoading(false);
  };

  return { downloadPdf, isLoading, error };
};
