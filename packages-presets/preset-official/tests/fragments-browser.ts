// Run with Bun; inspect focus, nested disclosure and logical addons in a browser.
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

function shell(id: string, direction: string) {
  return `<div id="${id}" dir="${direction}" class="input-shell input-shell--grid">
    <span id="${id}-top" class="input-affix input-affix--block-start">Account</span>
    <span id="${id}-start" class="input-affix input-affix--inline-start">@</span>
    <input id="${id}-input" aria-label="${direction} account" value="teasim">
    <span id="${id}-end" class="input-affix input-affix--inline-end">.com</span>
    <span id="${id}-bottom" class="input-affix input-affix--block-end">Shared boundary</span>
  </div>`;
}

const markup = `<main class="stack-column gap:4 p:4">
  <h1>Reusable fragments</h1>
  <div class="stack-row gap:4"><button id="focus" class="focus-ring">Focus</button><button id="flat" class="focus-ring focus-ring--flat">Flat</button><button id="inset" class="focus-ring focus-ring--inset">Inset</button></div>
  <details id="outer" class="collapse-motion" open>
    <summary id="outer-summary" class="collapse-marker-reset collapse-chevron stack-row justify-content:space-between">Outer disclosure</summary>
    <div class="p:3"><details id="inner" class="collapse-motion"><summary id="inner-summary" class="collapse-marker-reset collapse-chevron stack-row justify-content:space-between">Inner disclosure</summary><p id="inner-body">Inner content</p></details></div>
  </details>
  ${shell("ltr", "ltr")}${shell("rtl", "rtl")}
  <div id="multiline" class="input-shell input-shell--grid"><span class="input-affix input-affix--block-start">Notes</span><textarea id="notes" aria-label="Notes" rows="5">Text can grow.</textarea><span class="input-affix input-affix--block-end">Footer</span></div>
  <div id="nested-shell" class="input-shell input-shell--grid"><input aria-label="Outer field"><div class="input-affix input-affix--block-end"><input id="nested-input" aria-label="Nested control" disabled></div></div>
  <div id="legacy" class="input-shell"><span class="input-affix">@</span><input aria-label="Legacy field"></div>
  <pre id="results"></pre>
</main>`;

function checkBrowser() {
  const node = (id: string) => document.getElementById(id)!;
  const rect = (id: string) => node(id).getBoundingClientRect();
  const style = (id: string, pseudo?: string) => getComputedStyle(node(id), pseudo);
  const near = (a: number, b: number) => Math.abs(a - b) < 1;
  const checks = {
    noPageOverflow: document.documentElement.scrollWidth === innerWidth,
    gridEnabled: style("ltr").display === "grid",
    legacyUnchanged: style("legacy").display === "flex" && style("legacy").height === (innerWidth >= 768 ? "32px" : "36px"),
    ltrEdges: rect("ltr-start").right <= rect("ltr-input").left && rect("ltr-end").left >= rect("ltr-input").right,
    rtlEdges: rect("rtl-start").left >= rect("rtl-input").right && rect("rtl-end").right <= rect("rtl-input").left,
    fullWidthRows: near(rect("ltr-top").width, rect("ltr").width - 2) && near(rect("ltr-bottom").width, rect("ltr-top").width),
    verticalOrder: rect("ltr-top").bottom <= rect("ltr-input").top && rect("ltr-input").bottom <= rect("ltr-bottom").top,
    oneDivider: style("ltr-start").borderRightWidth === "1px" && style("ltr-start").borderLeftWidth === "0px" && style("ltr-top").borderBottomWidth === "1px",
    noLegacyAffixMargins: style("ltr-start").marginLeft === "0px" && style("ltr-end").marginRight === "0px",
    textareaNotFixed: rect("notes").height > 60 && rect("multiline").height > rect("notes").height,
    nestedControlUnchanged: style("nested-input").gridColumnStart === "auto" && style("nested-shell").opacity === "1",
    independentChevron: style("outer-summary", "::after").rotate !== style("inner-summary", "::after").rotate || node("outer").hasAttribute("open") === node("inner").hasAttribute("open"),
  };
  node("results").textContent = JSON.stringify({ passed: Object.values(checks).every(Boolean), viewport: innerWidth, checks }, null, 2);
}

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
const { css } = await generator.generate(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch() {
    return new Response(
      `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}html{font-size:16px}body{margin:0;background:white;color:#202020}main{max-width:480px}*,::before,::after{border-color:#999}button{padding:8px;border:1px solid #999;border-radius:4px}#results{white-space:pre-wrap;overflow-wrap:anywhere}</style>${markup}<script>addEventListener("load",${checkBrowser.toString()});addEventListener("resize",${checkBrowser.toString()});</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(server.url.href);
