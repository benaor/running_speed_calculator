import { WindowPrintRaceRecapExporter } from "@modules/race-prediction/infrastructure/adapters/WindowPrintRaceRecapExporter.adapter";
import type { Dependencies } from "./Dependencies.type";

export const devDependencies: Dependencies = {
  raceRecapExporter: new WindowPrintRaceRecapExporter(),
};
