import type { RacePredictionReadModel } from "../../../../application/readmodels/RacePrediction.readModel";
import { formatStrategy } from "../../format/formatStrategy";
import { PaceBarChart } from "../molecules/PaceBarChart";
import { PlanTable } from "../molecules/PlanTable";

type RacePlanPanelProps = Pick<RacePredictionReadModel, "plan" | "strategy">;

export const RacePlanPanel = ({ plan, strategy }: RacePlanPanelProps) => {
  const last = plan[plan.length - 1];
  const lastKmLabel = last ? (last.isPartial ? last.km.toFixed(2) : String(last.km)) : "";
  return (
    <div className="rounded-[20px] border border-[#e7e2d9] bg-white p-5.5">
      <div className="flex items-baseline justify-between gap-2.5">
        <h4 className="m-0 font-display text-[13px] font-extrabold uppercase tracking-[0.08em]">
          Plan de course
        </h4>
        <span className="text-[11.5px] text-[#8a8275]">{formatStrategy(strategy)}</span>
      </div>
      <PaceBarChart
        paceInSecondsPerKm={plan.map((row) => row.paceSeconds)}
        lastKmLabel={lastKmLabel}
      />
      <PlanTable plan={plan} />
      <div className="mt-2.5 text-[11.5px] text-[#9a9184]">
        {plan.length} segments · défile pour voir tout le plan
      </div>
    </div>
  );
};
