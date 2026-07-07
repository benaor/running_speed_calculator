import { type DocumentProps, renderToBuffer } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import type { RacePlanReadModel } from "../../application/readmodels/RacePlan.readModel";
import type { PdfBytes, RacePlanPdfExporter } from "../../core/ports/RacePlanPdfExporter.port";
import { RacePlanDocument } from "../pdf/RacePlanDocument";

export class ReactPdfRacePlanExporter implements RacePlanPdfExporter {
  async exportPdf(plan: RacePlanReadModel): Promise<PdfBytes> {
    // react-pdf's JSX typings disagree with Bun's React types; the double cast
    // is the known workaround — do not "fix" it away.
    const buffer = await renderToBuffer(
      (<RacePlanDocument data={plan} />) as unknown as ReactElement<DocumentProps>,
    );
    return new Uint8Array(buffer);
  }
}
