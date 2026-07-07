import { ReactPdfRacePlanExporter } from "../../../../race-plan/infrastructure/adapters/ReactPdfRacePlanExporter.adapter";
import type { Dependencies } from "./Dependencies.type";

export const prodDependencies: Dependencies = {
  racePlanPdfExporter: new ReactPdfRacePlanExporter(),
};
