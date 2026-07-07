import { HttpRaceRecapExporter } from "@modules/race-prediction/infrastructure/adapters/HttpRaceRecapExporter.adapter";
import type { Dependencies } from "./Dependencies.type";

export const devDependencies: Dependencies = {
  raceRecapExporter: new HttpRaceRecapExporter(),
};
