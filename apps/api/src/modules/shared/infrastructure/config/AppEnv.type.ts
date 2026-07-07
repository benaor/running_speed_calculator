import type { Dependencies } from "./dependencies/Dependencies.type";

export type AppEnv = {
  Variables: {
    dependencies: Dependencies;
  };
};
