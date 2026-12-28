import { renderToStaticMarkup } from "react-dom/server";
import { pageElement } from "../src/App.tsx";
import { buildStructuredData } from "../src/structuredData.ts";
import { SITE_ORIGIN } from "../src/routeRegistry.ts";

const escapeHtml = (v) =>
  v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const escapeAttr = (v) => escapeHtml(v).replaceAll('"', "&quot;");

export function renderRoute(meta, TEMPLATE) {
  const { path, page } = meta;
  const canonical = `${SITE_ORIGIN}${path === "/" ? "/" : path}`;
  const rendered = renderToStaticMarkup(pageElement({ page, path }));
  // Rewrite SPA hash-route links (href="#/x") to real crawlable paths (href="/x")
  // so no-JS crawlers can walk the link graph and read anchor text. Genuine
  // same-page anchors like #top and #main-content have no slash after # and are
  // left untouched. The client bundle re-renders and handles nav exactly as before.
  const body = rendered.replaceAll('href="#/', 'href="/').replaceAll("href='#/", "href='/");
  const jsonld = JSON.stringify(buildStructuredData(path));

  let html = TEMPLATE;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
  );
  html = html.replace(
    /<link rel="canonical"[^>]*>/,
    `<link rel="canonical" href="${escapeAttr(canonical)}" />`,
  );
  for (const [property, content] of [
    ["og:url", canonical], ["og:title", meta.title], ["og:description", meta.description],
  ]) {
    html = html.replace(
      new RegExp(`<meta\\s+property="${property}"[^>]*>`),
      `<meta property="${property}" content="${escapeAttr(content)}" />`,
    );
  }
  for (const [name, content] of [["twitter:title", meta.title], ["twitter:description", meta.description]]) {
    html = html.replace(
      new RegExp(`<meta\\s+name="${name}"[\\s\\S]*?\\/>`),
      `<meta name="${name}" content="${escapeAttr(content)}" />`,
    );
  }
  html = html.replace(
    /<script type="application\/ld\+json" data-site-jsonld>[\s\S]*?<\/script>/,
    `<script type="application/ld+json" data-site-jsonld>${jsonld}</script>`,
  );
  html = html.replace(/<div id="root">[\s\S]*?<\/div>/, `<div id="root">${body}</div>`);

  // Fail loudly if any target was missed, rather than shipping a half-prerendered page.
  for (const [label, needle] of [
    ["title", `<title>${escapeHtml(meta.title)}</title>`],
    ["canonical", `href="${escapeAttr(canonical)}"`],
    ["body", body.slice(0, 24)],
  ]) {
    if (body.length > 0 && !html.includes(needle)) {
      throw new Error(`prerender: ${label} not injected for ${path}`);
    }
  }
  return html;
}

