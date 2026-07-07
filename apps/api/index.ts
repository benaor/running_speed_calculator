import { createApp } from "./src/app";
import { prodDependencies } from "./src/modules/shared/infrastructure/config/dependencies/dependencies.prod";

const app = createApp(prodDependencies);
const port = Number(process.env.PORT ?? 3001);

export default {
  port,
  fetch: app.fetch,
};
