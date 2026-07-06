import type {
  PredictRacePlanFieldErrors,
  PredictRacePlanInput,
} from "../../../../../application/queries/PredictRacePlan.query";
import { FormField } from "../../atoms/FormField";
import { PrimaryButton } from "../../atoms/PrimaryButton";
import { SegmentedToggle } from "../../atoms/SegmentedToggle";

export type PredictionFormProps = {
  form: PredictRacePlanInput;
  errors: PredictRacePlanFieldErrors;
  onChangeRecentDistanceKm: (value: string) => void;
  onChangeRecentTime: (value: string) => void;
  onChangeTargetDistanceKm: (value: string) => void;
  onChangeStrategy: (value: PredictRacePlanInput["strategyKind"]) => void;
  onChangeNegativeIntensity: (value: string) => void;
  onCalculate: () => void;
};

export const PredictionForm = ({
  form,
  errors,
  onChangeRecentDistanceKm,
  onChangeRecentTime,
  onChangeTargetDistanceKm,
  onChangeStrategy,
  onChangeNegativeIntensity,
  onCalculate,
}: PredictionFormProps) => (
  <section className="no-print sticky top-5 rounded-[20px] border border-[#e7e2d9] bg-white p-5.5 shadow-[0_1px_2px_rgba(30,25,15,0.03)]">
    <h2 className="m-0 font-display text-[13px] font-extrabold uppercase tracking-[0.09em]">
      Tes données
    </h2>
    <p className="mt-1.5 mb-1 text-[13px] leading-[1.45] text-[#6b6459]">
      Renseigne une course récente puis ta cible.
    </p>

    <FormField
      label="Distance de course récente (km)"
      value={form.recentDistanceKm}
      onChange={onChangeRecentDistanceKm}
      placeholder="10"
      error={errors.recentDistanceKm}
    />
    <FormField
      label="Temps réalisé (hh:mm:ss)"
      value={form.recentTime}
      onChange={onChangeRecentTime}
      placeholder="00:45:00"
      inputMode="numeric"
      mono
      error={errors.recentTime}
    />
    <FormField
      label="Distance cible (km)"
      value={form.targetDistanceKm}
      onChange={onChangeTargetDistanceKm}
      placeholder="21.1"
      error={errors.targetDistanceKm}
    />

    <div className="mt-4.5">
      <span className="mb-1.5 block text-[12.5px] font-semibold text-[#3a352d]">
        Stratégie de course
      </span>
      <SegmentedToggle
        value={form.strategyKind}
        onChange={(value) => onChangeStrategy(value as "regular" | "negative")}
        options={[
          { value: "regular", label: "Allure régulière" },
          { value: "negative", label: "Negative split" },
        ]}
      />
    </div>

    {form.strategyKind === "negative" ? (
      <FormField
        label="Intensité du negative split (%)"
        value={form.negativeIntensityPercent}
        onChange={onChangeNegativeIntensity}
        placeholder="2"
        error={errors.negativeIntensityPercent}
      />
    ) : null}

    <PrimaryButton label="Calculer" onClick={onCalculate} />
  </section>
);
