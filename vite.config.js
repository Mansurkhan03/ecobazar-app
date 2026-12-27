import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const site = env.VITE_STOREFRONT_URL || process.env.URL;
  const origin = site ? new URL(site).origin : "";
  const api = (env.VITE_API_URL || "/api").replace(/\/$/, "");
  const target = new URL(api, env.VITE_API_ORIGIN || "http://localhost:8507");
  const proxy = {
    "^/sitemap\\.xml(?:\\?|$)": {
      target: target.origin,
      changeOrigin: true,
      rewrite: () => target.pathname.replace(/\/$/, "") + "/sitemap.xml",
    },
  };
  const robots = readFileSync("public/robots.txt", "utf8");
  const render = (base) => robots.replace("http://localhost:5173", base);
  function serve(server) {
    server.middlewares.use("/robots.txt", (req, res) => {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end(render(origin || new URL("http://" + req.headers.host).origin));
    });
  }
  return {
    appType: "spa",
    // Storefront components use the Composition API exclusively.
    define: { __VUE_OPTIONS_API__: false },
    server: { proxy },
    preview: { proxy },
    plugins: [
      vue(),
      {
        name: "storefront-discovery",
        configureServer: serve,
        configurePreviewServer: serve,
        writeBundle({ dir }) {
          if (origin) writeFileSync(join(dir, "robots.txt"), render(origin));
          if (/^https?:\/\//.test(api)) {
            const rules = readFileSync("public/_redirects", "utf8");
            writeFileSync(
              join(dir, "_redirects"),
              rules.replace("/api/sitemap.xml", api + "/sitemap.xml"),
            );
          }
        },
      },
    ],
  };
});
