// Raw form entries, exactly as typed by the user. The server re-validates and
// recomputes everything from these — the client never sends computed results.
export interface RaceRecapExportRequest {
  recentDistanceKm: string;
  recentTime: string;
  targetDistanceKm: string;
  strategyKind: "regular" | "negative";
  negativeIntensityPercent: string;
}

export interface RaceRecapExporter {
  export(request: RaceRecapExportRequest): Promise<void>;
}
