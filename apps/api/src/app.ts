import { Hono } from "hono";
import { racePlanRoute } from "./modules/race-plan/infrastructure/http/racePlan.route";
import type { AppEnv } from "./modules/shared/infrastructure/config/AppEnv.type";
import type { Dependencies } from "./modules/shared/infrastructure/config/dependencies/Dependencies.type";
import { createDependenciesMiddleware } from "./modules/shared/infrastructure/config/dependencies/dependencies.middleware";

export const createApp = (deps: Dependencies): Hono<AppEnv> => {
  const app = new Hono<AppEnv>();

  app.use("*", createDependenciesMiddleware(deps));

  app.get("/health", (c) => c.json({ status: "ok" }));
  app.route("/api/race-plan", racePlanRoute);

  return app;
};
