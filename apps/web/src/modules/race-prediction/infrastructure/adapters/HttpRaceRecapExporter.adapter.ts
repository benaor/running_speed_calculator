import { time } from "core";
import type {
  RaceRecapExporter,
  RaceRecapExportRequest,
} from "../../core/ports/RaceRecapExporter.port";

const PDF_ENDPOINT = "/api/race-plan/pdf";
const FILENAME = "race-plan.pdf";

const toNumber = (text: string): number => Number.parseFloat(text.replace(",", "."));

/**
 * Posts the raw form to the API and downloads the returned PDF blob.
 * Converts the form to the API contract (time → seconds via core time.parse,
 * intensity stays a percentage 0..25). The server recomputes everything.
 */
export class HttpRaceRecapExporter implements RaceRecapExporter {
  async export(request: RaceRecapExportRequest): Promise<void> {
    // The form was validated by the prediction query before export is offered.
    const recentTime = time.parse(request.recentTime);
    if (!recentTime.ok) {
      throw new Error(`PDF export failed: invalid time "${request.recentTime}"`);
    }
    const body: Record<string, unknown> = {
      recentDistanceKm: toNumber(request.recentDistanceKm),
      recentTimeSeconds: recentTime.value,
      targetDistanceKm: toNumber(request.targetDistanceKm),
      strategy: request.strategyKind === "negative" ? "negativeSplit" : "steady",
    };
    if (request.strategyKind === "negative") {
      body.intensity = toNumber(request.negativeIntensityPercent);
    }

    const response = await fetch(PDF_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`PDF export failed (${response.status})`);
    }

    triggerDownload(await response.blob());
  }
}

const triggerDownload = (blob: Blob): void => {
  // Guard for non-browser environments (tests): no object-URL support → skip.
  if (typeof URL.createObjectURL !== "function" || typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = FILENAME;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};
