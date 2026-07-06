import type { RacePlanRowReadModel } from "../../../../application/readmodels/RacePrediction.readModel";
import { formatClock, formatPace } from "../../format/formatTime";

const HEAD =
  "sticky top-0 z-10 bg-[#f1ece4] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.05em] text-[#6b6459] border-b border-[#e2dcd1]";

interface PlanTableProps {
  plan: RacePlanRowReadModel[];
}

export const PlanTable = ({ plan }: PlanTableProps) => (
  <div className="mt-4 overflow-hidden rounded-[14px] border border-[#ede8df]">
    <div className="max-h-90 overflow-y-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className={`${HEAD} text-left`}>Km</th>
            <th className={`${HEAD} text-left`}>Allure visée (min/km)</th>
            <th className={`${HEAD} text-right`}>Passage cumulé</th>
          </tr>
        </thead>
        <tbody>
          {plan.map((row) => (
            <tr key={row.km}>
              <td className="w-16 border-b border-[#f1ece3] px-4 py-2.5 text-[13.5px] font-semibold tabular-nums text-[#6b6459]">
                {row.isPartial ? row.km.toFixed(2) : row.km}
              </td>
              <td className="border-b border-[#f1ece3] px-4 py-2.5 font-mono text-sm font-semibold tabular-nums">
                {formatPace(row.paceSeconds)}
              </td>
              <td className="border-b border-[#f1ece3] px-4 py-2.5 text-right font-mono text-sm tabular-nums text-[#3a352d]">
                {formatClock(row.cumulativeSeconds)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
