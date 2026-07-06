import { expect, mock, test } from "bun:test";
import { WindowPrintRaceRecapExporter } from "./WindowPrintRaceRecapExporter.adapter";

test("calls window.print once", () => {
  const printMock = mock(() => {});
  // @ts-expect-error minimal window stub for the test
  globalThis.window = { print: printMock };
  new WindowPrintRaceRecapExporter().export();
  expect(printMock).toHaveBeenCalledTimes(1);
});
