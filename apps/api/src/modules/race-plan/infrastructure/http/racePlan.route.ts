import { Hono } from "hono";
import type { AppEnv } from "../../../shared/infrastructure/config/AppEnv.type";
import { BuildRacePlanQuery } from "../../application/queries/BuildRacePlan.query";
import { racePlanSchema } from "./racePlan.schema";

export const racePlanRoute = new Hono<AppEnv>();

racePlanRoute.post("/pdf", async (c) => {
  const json = await c.req.json().catch(() => null);
  const parsed = racePlanSchema.safeParse(json);

  if (!parsed.success) {
    return c.json({ error: "Invalid request", issues: parsed.error.issues }, 400);
  }

  // The server never trusts client-side results: everything is recomputed here.
  const plan = new BuildRacePlanQuery().execute(parsed.data);
  const { racePlanPdfExporter } = c.get("dependencies");
  const pdf = await racePlanPdfExporter.exportPdf(plan);

  return c.body(pdf, 200, {
    "content-type": "application/pdf",
    "content-disposition": 'attachment; filename="race-plan.pdf"',
  });
});
