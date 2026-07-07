import { serve } from "bun";
import index from "./index.html";

// Dev-only proxy: forward the PDF endpoint to the API so the browser stays
// same-origin (no CORS). Equivalent to a Vite server.proxy entry, adapted to
// Bun's dev server since this app has no Vite.
const API_TARGET = process.env.API_URL ?? "http://localhost:3001";

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/race-plan/pdf": {
      POST: (req) =>
        fetch(`${API_TARGET}/api/race-plan/pdf`, {
          method: "POST",
          headers: req.headers,
          body: req.body,
          // @ts-expect-error required by undici/Bun when forwarding a stream body
          duplex: "half",
        }),
    },

    "/api/hello": {
      async GET(_req) {
        return Response.json({
          message: "Hello, world!",
          method: "GET",
        });
      },
      async PUT(_req) {
        return Response.json({
          message: "Hello, world!",
          method: "PUT",
        });
      },
    },

    "/api/hello/:name": async (req) => {
      const name = req.params.name;
      return Response.json({
        message: `Hello, ${name}!`,
      });
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
