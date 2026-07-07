import type { RacePlanReadModel } from "../../application/readmodels/RacePlan.readModel";

export type PdfBytes = Uint8Array<ArrayBuffer>;

export interface RacePlanPdfExporter {
  exportPdf(plan: RacePlanReadModel): Promise<PdfBytes>;
}
