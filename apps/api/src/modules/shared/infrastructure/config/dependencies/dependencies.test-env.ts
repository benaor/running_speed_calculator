import type { RacePlanReadModel } from "../../../../race-plan/application/readmodels/RacePlan.readModel";
import type { PdfBytes } from "../../../../race-plan/core/ports/RacePlanPdfExporter.port";
import type { Dependencies } from "./Dependencies.type";

/** Fake exporter: route tests don't need to pay for a real react-pdf render. */
class FakeRacePlanPdfExporter {
  lastPlan: RacePlanReadModel | null = null;

  async exportPdf(plan: RacePlanReadModel): Promise<PdfBytes> {
    this.lastPlan = plan;
    return new TextEncoder().encode("%PDF-fake") as PdfBytes;
  }
}

export const createTestDependencies = (): Dependencies & {
  racePlanPdfExporter: FakeRacePlanPdfExporter;
} => ({
  racePlanPdfExporter: new FakeRacePlanPdfExporter(),
});
