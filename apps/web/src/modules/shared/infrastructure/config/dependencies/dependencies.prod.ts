import { WindowPrintRaceRecapExporter } from "@modules/race-prediction/infrastructure/adapters/WindowPrintRaceRecapExporter.adapter";
import type { Dependencies } from "./Dependencies.type";

export const prodDependencies: Dependencies = {
  raceRecapExporter: new WindowPrintRaceRecapExporter(),
};
