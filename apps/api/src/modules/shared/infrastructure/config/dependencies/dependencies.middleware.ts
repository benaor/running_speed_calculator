import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../AppEnv.type";
import type { Dependencies } from "./Dependencies.type";

export const createDependenciesMiddleware = (deps: Dependencies) =>
  createMiddleware<AppEnv>(async (c, next) => {
    c.set("dependencies", deps);
    await next();
  });
