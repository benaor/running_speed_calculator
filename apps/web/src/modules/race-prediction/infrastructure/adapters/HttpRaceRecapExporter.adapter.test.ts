import { afterEach, expect, mock, test } from "bun:test";
import type { RaceRecapExportRequest } from "../../core/ports/RaceRecapExporter.port";
import { HttpRaceRecapExporter } from "./HttpRaceRecapExporter.adapter";

const aRequest = (overrides: Partial<RaceRecapExportRequest> = {}): RaceRecapExportRequest => ({
  recentDistanceKm: "10",
  recentTime: "00:45:00",
  targetDistanceKm: "21.1",
  strategyKind: "regular",
  negativeIntensityPercent: "2",
  ...overrides,
});

const stubFetchOk = () => {
  const fetchMock = mock(async () => new Response(new Blob([new Uint8Array([1, 2, 3])])));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
};

afterEach(() => {
  mock.restore();
});

test("POSTs the raw form converted to the API contract", async () => {
  const fetchMock = stubFetchOk();
  await new HttpRaceRecapExporter().export(aRequest());

  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe("/api/race-plan/pdf");
  expect(init.method).toBe("POST");
  expect(JSON.parse(init.body as string)).toEqual({
    recentDistanceKm: 10,
    recentTimeSeconds: 2700,
    targetDistanceKm: 21.1,
    strategy: "steady",
  });
});

test("maps a negative split and sends intensity as a percentage", async () => {
  const fetchMock = stubFetchOk();
  await new HttpRaceRecapExporter().export(
    aRequest({ strategyKind: "negative", negativeIntensityPercent: "10" }),
  );
  const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect(JSON.parse(init.body as string)).toMatchObject({
    strategy: "negativeSplit",
    intensity: 10,
  });
});

test("parses comma decimals", async () => {
  const fetchMock = stubFetchOk();
  await new HttpRaceRecapExporter().export(aRequest({ targetDistanceKm: "10,5" }));
  const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect(JSON.parse(init.body as string).targetDistanceKm).toBe(10.5);
});

test("rejects when the server responds with an error status", async () => {
  globalThis.fetch = mock(
    async () => new Response("nope", { status: 400 }),
  ) as unknown as typeof fetch;
  await expect(new HttpRaceRecapExporter().export(aRequest())).rejects.toThrow();
});
