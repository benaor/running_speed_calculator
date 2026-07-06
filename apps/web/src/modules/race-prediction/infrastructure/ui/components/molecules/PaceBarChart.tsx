import { computePaceBars } from "../../format/paceBars";

interface PaceBarChartProps {
  paceInSecondsPerKm: number[];
  lastKmLabel: string;
}

export const PaceBarChart = ({ paceInSecondsPerKm, lastKmLabel }: PaceBarChartProps) => {
  const bars = computePaceBars(paceInSecondsPerKm);
  return (
    <div className="mt-4 rounded-[14px] border border-[#ede8df] bg-[#fbfaf8] px-4 pt-4 pb-3">
      <div className="flex h-30 items-end gap-0.75">
        {bars.map((bar, index) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: bars are positional by km
            key={index}
            className="min-w-0.5 flex-1 rounded-t"
            style={{
              height: `${bar.heightPercent.toFixed(1)}%`,
              background: `rgba(250,70,22,${bar.opacity})`,
            }}
          />
        ))}
      </div>
      <div className="mt-2.5 flex justify-between text-[11px] text-[#9a9184]">
        <span>Km 1</span>
        <span className="font-semibold text-[#8a8275]">
          ↑ barre plus haute = allure plus rapide
        </span>
        <span>Km {lastKmLabel}</span>
      </div>
    </div>
  );
};
