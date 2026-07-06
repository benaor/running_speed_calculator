import type { RacePredictionReadModel } from "../../../../application/readmodels/RacePrediction.readModel";
import { formatStrategy } from "../../format/formatStrategy";
import { formatHero, formatPace } from "../../format/formatTime";

type ResultHeroProps = Pick<
  RacePredictionReadModel,
  "targetDistanceKm" | "predictedTimeSeconds" | "avgPaceSeconds" | "strategy"
>;

export const ResultHero = ({
  targetDistanceKm,
  predictedTimeSeconds,
  avgPaceSeconds,
  strategy,
}: ResultHeroProps) => (
  <div className="relative overflow-hidden rounded-[22px] bg-ink px-8 py-7.5 text-white">
    <div className="absolute -right-12 -top-12 h-50 w-50 rounded-full border-24 border-[rgba(250,70,22,0.14)]" />
    <div className="relative">
      <div className="text-xs font-bold uppercase tracking-[0.13em] text-[#ff7a50]">
        Temps prédit · {targetDistanceKm} km
      </div>
      <div className="mt-3 font-display text-[92px] font-black leading-[0.92] tracking-[-0.035em] tabular-nums">
        {formatHero(predictedTimeSeconds)}
      </div>
      <div className="mt-3.5 text-[15px] text-[#c9c2b6]">
        Allure moyenne{" "}
        <strong className="font-mono text-white">{formatPace(avgPaceSeconds)}</strong> /km
        &nbsp;·&nbsp; {formatStrategy(strategy)}
      </div>
    </div>
  </div>
);
