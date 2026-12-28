// Browserless prerender.
//
// Renders every route in the shared registry to static HTML using React 19's server
// renderer, then writes a real dist/<route>/index.html with that route's own title,
// meta description, canonical, and JSON-LD baked into the served HTML. No browser is
// launched; the registry also drives generate-sitemap.mjs.
//
// The client bundle is untouched: main.tsx still client-renders on load, so users get
// the identical interactive app. This step only fills the pre-JS HTML that crawlers and
// AI fetchers (GPTBot, ClaudeBot, PerplexityBot, CCBot) read.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { publicRoutes } from "../src/routeRegistry.ts";
import { renderRoute } from "./render-static-route.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const TEMPLATE = readFileSync(join(DIST, "index.html"), "utf8");
// Optional capture for the Astro parity gate; ordinary builds are unchanged.
if (process.env.AQR_ASTRO_TEMPLATE) writeFileSync(process.env.AQR_ASTRO_TEMPLATE, TEMPLATE);

let written = 0;
for (const route of publicRoutes) {
  const { path } = route;
  const html = renderRoute(route, TEMPLATE);
  const outPath = path === "/" ? join(DIST, "index.html") : join(DIST, path.replace(/^\//, ""), "index.html");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html);
  written += 1;
}
console.log(`Prerendered ${written} routes to static HTML.`);
