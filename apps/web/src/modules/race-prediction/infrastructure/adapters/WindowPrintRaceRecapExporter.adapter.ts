import type { RaceRecapExporter } from "../../core/ports/RaceRecapExporter.port";

export class WindowPrintRaceRecapExporter implements RaceRecapExporter {
  export(): void {
    window.print();
  }
}
