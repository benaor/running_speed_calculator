import type { TrainingZoneKey } from "../../../../core/entities/TrainingZone.entity";
import { ZoneDot } from "../atoms/ZoneDot";

export const ZONE_DOT_COLORS: Record<TrainingZoneKey, string> = {
  footing: "bg-[#fbcfbe]",
  endurance: "bg-[#f79e7a]",
  seuil: "bg-[#f86a3a]",
  vma: "bg-[#fa4616]",
};

interface TrainingZoneCardProps {
  label: string;
  hint: string;
  paceLabel: string;
  dotColorClass: string;
}

export const TrainingZoneCard = ({
  label,
  hint,
  paceLabel,
  dotColorClass,
}: TrainingZoneCardProps) => (
  <div className="rounded-[14px] border border-[#ede8df] bg-[#fcfbf9] p-3.5">
    <div className="flex items-center gap-2">
      <ZoneDot colorClass={dotColorClass} />
      <span className="text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#6b6459]">
        {label}
      </span>
    </div>
    <div className="mt-2.5 font-display text-[29px] font-extrabold tabular-nums tracking-[-0.01em]">
      {paceLabel}
    </div>
    <div className="mt-0.5 text-[11px] text-[#9a9184]">{hint}</div>
  </div>
);
