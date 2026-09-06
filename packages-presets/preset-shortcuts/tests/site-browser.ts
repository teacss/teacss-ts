// Run with Bun, then open the printed URL at 320, 768, 1440 and 1920px.
// Add ?large=1 for 200% text; Tab tests focus without clipped outlines.
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetShortcuts } from "../src";

const markup = `
<div id="shell" class="site">
  <header class="site-section"><div id="header" class="site-content"><nav class="navbar p:4"><a id="focus" href="#grid">Site fixture</a></nav></div></header>
  <main class="site-main"><section class="site-section"><div id="content" class="site-content"><div id="intro" class="site-intro"><h1>Shared site frame</h1><p>Minimum height; natural content.</p></div></div></section></main>
  <footer class="site-section"><div id="footer" class="site-content p:4">Footer</div></footer>
</div>
<section id="grid-section" class="site-section"><div id="grid-content" class="site-content">
  <div class="site-intro">A grid follows the introduction.</div>
  <div id="grid" class="site-grid grid-columns:[repeat(2,minmax(0,1fr))]">
    <div id="cell-a" class="site-cell">First</div><div id="cell-b" class="site-cell">Second</div><div id="cell-c" class="site-cell">Partial row</div>
  </div>
</div></section>
<section id="rtl-section" class="site-section" dir="rtl"><div class="site-content"><div id="rtl-grid" class="site-grid grid-columns:[repeat(2,minmax(0,1fr))]"><div id="rtl-a" class="site-cell">Start</div><div id="rtl-b" class="site-cell">End</div></div></div></section>
<section id="single-section" class="site-section"><div class="site-content"><div id="single-grid" class="site-grid"><div class="site-cell">Single cell</div></div></div></section>
<section id="empty-section" class="site-section"><div class="site-content"><div id="empty-grid" class="site-grid"></div></div></section>
<div id="custom" style="--site-content-width:240px;--site-gutter:12px"><section class="site-section"><div id="custom-content" class="site-content p:4">Custom frame</div></section>
<div id="nested" style="width:120px;--site-content-width:80px;--site-gutter:100px"><section class="site-section"><div id="nested-content" class="site-content">Nested</div></section></div></div>
<section class="site-section" style="max-width:320px"><div class="site-content"><div id="long" class="site-intro"><h2>Content can grow.</h2><p>Long descriptions should expand the introduction, not collide with the next section. Translation, narrow viewports and enlarged text need more room, so this block has a minimum height and no fixed height. More content continues naturally in reading order.</p></div></div></section>
<div id="rule" class="site-rule" aria-hidden="true"></div>
<pre id="results"></pre>`;

function checkBrowser() {
  const node = (id: string) => document.getElementById(id)!;
  const rect = (id: string) => node(id).getBoundingClientRect();
  const style = (id: string, pseudo?: string) => getComputedStyle(node(id), pseudo);
  const close = (a: number, b: number) => Math.abs(a - b) < 0.1;
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
  const gutter = Math.min(innerWidth / 4, Math.max(rem, Math.min(3 * rem, innerWidth * 0.1875 - 6 * rem)));
  const contentWidth = Math.min(80 * rem, innerWidth - 2 * gutter);
  const checks = {
    noHorizontalOverflow: document.documentElement.scrollWidth === innerWidth,
    shellFillsViewport: rect("shell").height >= innerHeight && close(rect("footer").bottom + 1, rect("shell").bottom),
    shortShellIsViewportHeight: new URLSearchParams(location.search).has("large") || close(rect("shell").height, innerHeight),
    headerAligned: close(rect("header").x, rect("content").x) && close(rect("header").width, rect("content").width),
    footerAligned: close(rect("footer").x, rect("content").x) && close(rect("footer").width, contentWidth),
    centredWidth: close(rect("content").width, contentWidth) && close(rect("content").x, (innerWidth - contentWidth) / 2),
    introMinimum: rect("intro").height >= 12 * rem,
    longContentGrows: rect("long").height > 12 * rem && node("long").scrollHeight <= node("long").clientHeight,
    adjacentColumns: close(rect("cell-a").right, rect("cell-b").left) && style("cell-a").borderRightWidth === "1px" && style("cell-b").borderLeftWidth === "0px",
    adjacentRows: close(rect("cell-a").bottom, rect("cell-c").top) && style("cell-c").borderTopWidth === "0px",
    trailingGridOverlap: close(rect("grid").bottom, rect("grid-section").bottom),
    firstGridSharesSectionEdge: style("rtl-grid").borderTopWidth === "0px",
    rtlColumns: close(rect("rtl-b").right, rect("rtl-a").left) && style("rtl-a").borderLeftWidth === "1px" && style("rtl-b").borderRightWidth === "0px",
    singleGrid: close(rect("single-grid").bottom, rect("single-section").bottom),
    emptyGrid: rect("empty-section").height >= 0 && node("empty-section").scrollHeight <= 1,
    customWidth: close(rect("custom-content").width, Math.min(240, innerWidth - 24)),
    nestedGutterCapped: close(rect("nested-content").width, 60) && close(rect("nested-content").x - rect("nested").x, 30),
    ruleMinimum: close(rect("rule").height, 0.75 * rem),
    nonInteractiveLines: style("content", "::before").pointerEvents === "none" && style("content", "::after").pointerEvents === "none",
    unclippedFocus: style("grid-content").overflow === "visible" && style("grid").overflow === "visible",
  };
  node("results").textContent = JSON.stringify({ passed: Object.values(checks).every(Boolean), viewport: innerWidth, checks }, null, 2);
}

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetShortcuts()] });
const { css } = await generator.generate(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const large = new URL(request.url).searchParams.has("large");
    return new Response(
      `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}
      html{font-size:${large ? 32 : 16}px}body{margin:0;color:#202020;background:#fff}*,::before,::after{border-color:#9b9b9b}h1,h2,p{margin:0;overflow-wrap:anywhere}a:focus-visible{outline:2px solid #006f68;outline-offset:4px}#results{white-space:pre-wrap;overflow-wrap:anywhere;padding:16px}
      </style>${markup}<script>window.addEventListener("load", ${checkBrowser.toString()});window.addEventListener("resize", ${checkBrowser.toString()});</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(server.url.href);
