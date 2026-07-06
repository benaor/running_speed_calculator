export type TrainingZoneKey = "footing" | "endurance" | "seuil" | "vma";

export interface TrainingZone {
  key: TrainingZoneKey;
  label: string;
  hint: string;
  paceCoefficient: number;
}

export const TRAINING_ZONES: readonly TrainingZone[] = [
  { key: "footing", label: "Footing", hint: "récupération", paceCoefficient: 1.3 },
  { key: "endurance", label: "Endurance", hint: "fondamentale", paceCoefficient: 1.2 },
  { key: "seuil", label: "Seuil", hint: "tempo", paceCoefficient: 1.06 },
  { key: "vma", label: "VMA", hint: "fractionné", paceCoefficient: 0.95 },
];
