import type { RaceStrategy } from "../../../core/entities/RaceStrategy.entity";

export const formatStrategy = (strategy: RaceStrategy): string =>
  strategy.kind === "negative"
    ? `Negative split · ${strategy.intensityPercent} %`
    : "Allure régulière";
