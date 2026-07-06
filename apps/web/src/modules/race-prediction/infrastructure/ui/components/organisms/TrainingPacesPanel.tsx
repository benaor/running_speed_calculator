import type { RacePredictionReadModel } from "../../../../application/readmodels/RacePrediction.readModel";
import { formatPace } from "../../format/formatTime";
import { TrainingZoneCard, ZONE_DOT_COLORS } from "../molecules/TrainingZoneCard";

type TrainingPacesPanelProps = Pick<RacePredictionReadModel, "trainingPaces">;

export const TrainingPacesPanel = ({ trainingPaces }: TrainingPacesPanelProps) => (
  <div className="rounded-[20px] border border-[#e7e2d9] bg-white p-5.5">
    <div className="flex items-baseline justify-between gap-2.5">
      <h4 className="m-0 font-display text-[13px] font-extrabold uppercase tracking-[0.08em]">
        Allures d'entraînement
      </h4>
      <span className="font-mono text-[11.5px] text-[#8a8275]">min/km</span>
    </div>
    <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {trainingPaces.map((zone) => (
        <TrainingZoneCard
          key={zone.zoneKey}
          label={zone.label}
          hint={zone.hint}
          paceLabel={formatPace(zone.paceSeconds)}
          dotColorClass={ZONE_DOT_COLORS[zone.zoneKey]}
        />
      ))}
    </div>
  </div>
);
