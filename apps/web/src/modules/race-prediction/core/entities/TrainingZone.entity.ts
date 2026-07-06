export type TrainingZoneKey = "footing" | "endurance" | "seuil" | "vma";

export interface TrainingZone {
  key: TrainingZoneKey;
  label: string;
  hint: string;
  fractionOfVma: number;
}

export const TRAINING_ZONES: readonly TrainingZone[] = [
  { key: "footing", label: "Footing", hint: "récupération", fractionOfVma: 0.73 },
  { key: "endurance", label: "Endurance", hint: "fondamentale", fractionOfVma: 0.78 },
  { key: "seuil", label: "Seuil", hint: "tempo", fractionOfVma: 0.89 },
  { key: "vma", label: "VMA", hint: "fractionné", fractionOfVma: 1.0 },
];
