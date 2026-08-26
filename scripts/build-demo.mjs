// Folds the static export into ONE self-contained HTML file that can be
// published as an Artifact. The result is a browsable preview: every route is
// embedded as a pre-rendered section, and a small vanilla layer restores the
// interactions React would normally provide (routing, tabs, theme, palette,
// notifications). It is a preview of the app, not the app itself.
//
//   STATIC_DEMO=1 npx next build && node scripts/build-demo.mjs

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { parse } from "node-html-parser";

const DIST = ".next-demo";
const OUT = "demo/namayandegi-preview.html";

/* ---------- collect routes ---------- */

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      return name === "_next" ? [] : walk(full);
    }
    return full.endsWith(".html") ? [full] : [];
  });
}

const files = walk(DIST).sort();

function routeOf(file) {
  const rel = relative(DIST, file).replace(/\\/g, "/").replace(/\.html$/, "");
  return rel === "index" ? "/" : "/" + rel;
}

/* ---------- extract pieces ---------- */

function bodyOf(html) {
  const doc = parse(html);
  const body = doc.querySelector("body");
  if (!body) throw new Error("no body");

  // Because the app has a root loading.tsx, React streams each page: the
  // loading fallback renders inline and the real markup is parked in a
  // hidden <div id="S:n"> that an inline script swaps in on load. The preview
  // does not hydrate, so perform that swap here at build time.
  const streamed = body.querySelector('div[id^="S:"]');
  const root = streamed ?? body;

  root.querySelectorAll("script, template").forEach((n) => n.remove());
  return root.innerHTML;
}

function titleOf(html) {
  const m = html.match(/<title>([\s\S]*?)<\/title>/i);
  return m ? m[1].replace(/&amp;/g, "&").trim() : "";
}

const cssFile = walk(DIST + "/_next")
  .concat(
    readdirSync(DIST + "/_next/static/chunks")
      .filter((f) => f.endsWith(".css"))
      .map((f) => join(DIST, "_next/static/chunks", f))
  )
  .find((f) => f.endsWith(".css"));

const css = readFileSync(cssFile, "utf8");

const routes = files
  .map((f) => ({ route: routeOf(f), html: readFileSync(f, "utf8") }))
  .filter((r) => r.route !== "/_not-found")
  .map((r) => ({
    route: r.route,
    title: titleOf(r.html),
    body: bodyOf(r.html),
  }));

console.log(`embedding ${routes.length} routes, css ${(css.length / 1024) | 0}KB`);

/* ---------- data the interaction layer needs ---------- */

const searchIndex = JSON.parse(
  readFileSync("demo/search-index.json", "utf8")
);
const inboxes = JSON.parse(readFileSync("demo/inboxes.json", "utf8"));

/* ---------- assemble ---------- */

const sections = routes
  .map(
    (r) =>
      `<div class="rt" data-route="${r.route}" data-title="${r.title.replace(/"/g, "&quot;")}" hidden>${r.body}</div>`
  )
  .join("\n");

const runtime = readFileSync("scripts/demo-runtime.js", "utf8");

const page = `<title>پیش‌نمایش سامانه نمایندگان</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap">
<style>
${css}
/* the export references self-hosted next/font files that are not bundled here */
:root{--font-vazirmatn:"Vazirmatn";--font-plex-mono:"IBM Plex Mono";}
html{direction:rtl}
.rt[hidden]{display:none}
#demo-bar{position:sticky;top:0;z-index:60;display:flex;align-items:center;gap:10px;
  padding:7px 16px;background:var(--invert);color:var(--invert-fg);
  font-family:"IBM Plex Mono",monospace;font-size:11px;letter-spacing:.04em}
#demo-bar b{font-weight:500}
#demo-bar .sp{flex:1}
#demo-bar span.hint{opacity:.75}
</style>

<div id="demo-bar">
  <b>پیش‌نمایش استاتیک</b>
  <span class="hint">دادهٔ نمونه · بدون بک‌اند</span>
  <span class="sp"></span>
  <span class="hint" id="demo-route">/portal</span>
</div>

<div id="app">
${sections}
</div>

<script>
window.__DEMO__ = {
  search: ${JSON.stringify(searchIndex)},
  inbox: ${JSON.stringify(inboxes)}
};
${runtime}
</script>
`;

writeFileSync(OUT, page);
const kb = (Buffer.byteLength(page) / 1024) | 0;
console.log(`wrote ${OUT} — ${kb}KB`);
