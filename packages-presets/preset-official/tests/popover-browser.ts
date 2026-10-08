// Run with Bun. Open each placement at narrow/desktop widths, activate the
// native trigger, inspect containment, then use Escape to check focus return.
import { browserStyles } from "./browser-styles";

const placements = ["block-start", "block-start-inline-start", "block-start-inline-end", "inline-end", "inline-end-block-start", "inline-end-block-end", "block-end", "block-end-inline-start", "block-end-inline-end", "inline-start", "inline-start-block-start", "inline-start-block-end"];
const markup = (placement: string) => `<button id="trigger" popovertarget="panel">Open</button>
<div id="panel" popover="auto" role="dialog" aria-labelledby="title" class="popover-content popover-content--${placement}">
<h2 id="title" class="popover-title">Workspace details</h2>
<p class="popover-description">This tall content must remain readable when neither the requested side nor its opposite has enough room. The viewport fallback preserves the complete surface.</p>
<button popovertarget="panel" popovertargetaction="hide">Close</button></div>`;
const content = `<h2 class="popover-title">Workspace details</h2><p class="popover-description">Content spacing is shared. Runtime and surface ownership stay local.</p><button>First content action</button><button>Second action</button>`;
const overrides = [false, true]
  .flatMap((shortcutImportant) =>
    [false, true].flatMap((utilityImportant) =>
      [false, true].flatMap((reverse) =>
        ["", "@sm"].map((condition) => {
          const classes = [`overlay-content${shortcutImportant ? "!" : ""}${condition}`, ...["p:2", "p-inline:3", "gap:0", "d:grid"].map((leaf) => `${leaf}${utilityImportant ? "!" : ""}${condition}`)];
          if (reverse) classes.reverse();
          return `<div data-override data-shortcut-important="${shortcutImportant}" data-utility-important="${utilityImportant}" data-condition="${condition}" class="${classes.join(" ")}"><span>A</span><span>B</span></div>`;
        }),
      ),
    ),
  )
  .join("");
const newMarkup = `<button id="trigger" popovertarget="panel">Open native content</button>
<div id="panel" popover="auto" role="dialog" aria-label="Native content" class="popover-content popover-content--block-end p:0 gap:0"><div id="native-content" class="overlay-content">${content}</div></div>
<button id="react-trigger" aria-controls="react-popup" aria-expanded="false">Open React-shaped content</button>
<div id="portal"><div id="positioner" hidden><div id="react-popup" role="dialog" aria-label="React-shaped content" class="surface-popup">
<div id="viewport"><div id="current"><div id="react-content" class="overlay-content p:0">${content}</div></div><div id="previous" hidden><div class="overlay-content p:0"><p>Previous content</p><button>Previous action</button></div></div></div></div></div></div>
<div id="hidden-content" hidden class="overlay-content"><button>Hidden content action</button></div>
<section id="overrides">${overrides}</section><pre id="results"></pre>`;

function checkContent(layers: boolean) {
  const results: { name: string; passed: boolean; actual?: unknown }[] = [];
  const check = (name: string, passed: boolean, actual?: unknown) => results.push({ name, passed, actual });
  const node = (id: string) => document.getElementById(id)!;
  const style = (id: string) => getComputedStyle(node(id));
  const near = (a: number, b: number) => Math.abs(a - b) < 0.1;
  const spacing = Number.parseFloat(style("native-content").paddingTop);
  const rootStyle = getComputedStyle(document.documentElement);
  const base = rootStyle.getPropertyValue("--spacing").trim() || "0.25rem";
  // p:4 / gap:4 are four spacing units; --spacing is a rem (or px) length on html.
  const expected = 4 * (base.endsWith("rem") ? Number.parseFloat(base) * Number.parseFloat(rootStyle.fontSize) : Number.parseFloat(base));
  check("native column and scaled padding/gap", style("native-content").display === "flex" && style("native-content").flexDirection === "column" && near(spacing, expected) && near(Number.parseFloat(style("native-content").gap), expected), style("native-content").cssText);
  if (node("panel").matches(":popover-open")) {
    const [first, second] = [...node("native-content").children].map((child) => child.getBoundingClientRect());
    const flow = style("native-content").writingMode;
    const gap = flow === "horizontal-tb" ? second!.top - first!.bottom : flow === "vertical-rl" ? first!.left - second!.right : second!.left - first!.right;
    check("content gap follows its column axis", near(gap, expected), { flow, gap, expected });
  }
  check("single native padding owner", style("panel").paddingTop === "0px" && style("panel").gap === "0px");
  check("native visibility owned by Popover", (style("panel").display !== "none") === node("panel").matches(":popover-open"));
  check("Standard or explicit app reset protects hidden content", style("hidden-content").display === "none");
  check("react inner gap only", style("react-content").paddingTop === "0px" && near(Number.parseFloat(style("react-content").gap), expected) && style("react-content").flexDirection === "column");
  check("viewport owns padding once", near(Number.parseFloat(style("viewport").paddingTop), expected) && style("viewport").display === "block" && style("viewport").gap === "normal");
  if (!node("positioner").hasAttribute("hidden")) {
    const popup = node("react-popup").getBoundingClientRect();
    const viewport = node("viewport").getBoundingClientRect();
    check("viewport width deducts its inline padding", near(viewport.width, popup.width - 2), { popup: popup.width, viewport: viewport.width });
    check("closed previous panel excluded", style("previous").display === "none");
  }
  for (const element of document.querySelectorAll<HTMLElement>("[data-override]")) {
    if (element.dataset.condition && !matchMedia("(min-width:768px)").matches) continue;
    const shortcutWins = element.dataset.shortcutImportant === "true" && (element.dataset.utilityImportant !== "true" || layers);
    const value = getComputedStyle(element);
    const unit = expected / 4;
    check(
      `${element.className}: override`,
      value.display === (shortcutWins ? "flex" : "grid") && near(Number.parseFloat(value.paddingBlockStart), unit * (shortcutWins ? 4 : 2)) && near(Number.parseFloat(value.paddingInlineStart), unit * (shortcutWins ? 4 : 3)) && near(Number.parseFloat(value.gap), shortcutWins ? expected : 0),
      { display: value.display, block: value.paddingBlockStart, inline: value.paddingInlineStart, gap: value.gap },
    );
  }
  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  node("results").textContent = JSON.stringify(report);
  return report;
}

function manageNativePopoverFocus() {
  const panel = document.getElementById("panel")!;
  let returnFocus = false;
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") returnFocus = true;
  });
  panel.addEventListener("click", (event) => {
    if ((event.target as Element).closest("[popovertargetaction=hide]")) returnFocus = true;
  });
  panel.addEventListener("toggle", (event) => {
    if (event.newState === "open") {
      returnFocus = false;
      panel.querySelector("button")!.focus();
    } else if (returnFocus) {
      returnFocus = false;
      // Native focus restoration or another action may already have moved focus
      // before this queued event runs. Only replace focus lost inside the panel.
      if (document.activeElement === document.body || panel.contains(document.activeElement)) document.getElementById("trigger")!.focus();
    }
  });
}

const pages = await browserStyles(placements.map(markup).join("\n") + newMarkup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const query = new URL(request.url).searchParams;
    const requested = query.get("placement") ?? "block-end";
    const placement = placements.includes(requested) ? requested : "block-end";
    const direction = query.get("dir") === "rtl" ? "rtl" : "ltr";
    const large = query.get("large") === "1";
    const compact = query.get("compact") === "1";
    const sample = query.get("sample") === "content";
    return new Response(
      `<!doctype html><html lang="en" dir="${direction}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Popover collision and content fixture</title><style>${pages.css(query)}${pages.baseline(query)}
html{font-size:${large ? 32 : 16}px}body{margin:0;font-family:system-ui}
#trigger{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%)}
button{font:inherit;padding:.25em .5em;border:1px solid;border-radius:.25em}
#panel{background:white;color:#171717;border-color:#737373}
${sample ? `h2,p{margin:0}${query.get("preflight") === "false" ? "[hidden]{display:none!important}" : ""}#positioner{position:fixed;top:60px;left:5%;max-width:90%;--popup-inline-size:320px}#react-popup{inline-size:var(--popup-inline-size);max-inline-size:100%;box-sizing:border-box;border:1px solid;background:#fff;color:#171717}#viewport{--viewport-inline-padding:calc(var(--spacing) * 4);inline-size:calc(100% - var(--viewport-inline-padding) * 2);padding:calc(var(--spacing) * 4);box-sizing:content-box;overflow:auto}#overrides{position:absolute;top:100vh}` : `#panel p{min-height:${compact ? 0 : 45}vh}#panel>*{flex-shrink:0}`}
</style>${sample ? newMarkup : markup(placement)}
<script>(${manageNativePopoverFocus.toString()})();
${sample ? `window.checkContent=()=>(${checkContent.toString()})(${query.get("layers") === "1"});const trigger=document.getElementById('react-trigger'),positioner=document.getElementById('positioner');trigger.onclick=()=>{positioner.hidden=false;trigger.setAttribute('aria-expanded','true');document.querySelector('#react-content button').focus()};positioner.onkeydown=event=>{if(event.key==='Escape'){positioner.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.focus()}};` : ""}</script></html>`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
});
console.log(JSON.stringify({ teacssBrowserFixture: "popover", url: server.url.href, routes: pages.routes.map((route) => `${route}&sample=content`), placements }));
