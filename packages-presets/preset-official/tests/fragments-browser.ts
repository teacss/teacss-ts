// Run with Bun; inspect focus, nested disclosure and logical addons in a browser.
import { browserStyles } from "./browser-styles";

function shell(id: string, direction: string) {
  return `<div id="${id}" dir="${direction}" class="input-shell input-shell--grid">
    <span id="${id}-top" class="input-affix input-affix--block-start">Account</span>
    <span id="${id}-start" class="input-affix input-affix--inline-start">@</span>
    <input id="${id}-input" aria-label="${direction} account" value="teasim">
    <span id="${id}-end" class="input-affix input-affix--inline-end">.com</span>
    <span id="${id}-bottom" class="input-affix input-affix--block-end">Shared boundary</span>
  </div>`;
}

const focusOverrides = [false, true]
  .flatMap((shortcutImportant) =>
    [false, true].flatMap((utilityImportant) =>
      [false, true].map((reverse) => {
        const classes = [
          `look-ring-shadow${shortcutImportant ? "!" : ""}@focus-visible`,
          ...["shadow-outline-width:3", "shadow-outline-offset:2", "shadow-outline-color:[#008000]"].map((leaf) => `${leaf}${utilityImportant ? "!" : ""}@focus-visible`),
          ...["outline-width:3", "outline-offset:2"].map((leaf) => `${leaf}${utilityImportant ? "!" : ""}@focus-visible@forced-colors`),
        ];
        if (reverse) classes.reverse();
        return `<button id="focus-override-${Number(shortcutImportant)}-${Number(utilityImportant)}-${Number(reverse)}" data-focus-override data-shortcut-important="${shortcutImportant}" data-utility-important="${utilityImportant}" class="${classes.join(" ")}">Explicit override</button>`;
      }),
    ),
  )
  .join("");

const markup = `<main class="stack-column gap:4 p:4">
  <h1>Reusable fragments</h1>
  <div class="stack-row gap:4"><button id="focus" class="look-ring@focus-visible">Focus</button><button id="flat" class="look-ring-flat@focus-visible">Flat</button><button id="inset" class="look-ring-inset@focus-visible">Inset</button></div>
  <details id="outer" class="collapse-motion" open>
    <summary id="outer-summary" class="collapse-marker-reset collapse-chevron stack-row juc:space-between">Outer disclosure</summary>
    <div class="p:3"><details id="inner" class="collapse-motion"><summary id="inner-summary" class="collapse-marker-reset collapse-chevron stack-row juc:space-between">Inner disclosure</summary><p id="inner-body">Inner content</p></details></div>
  </details>
  ${shell("ltr", "ltr")}${shell("rtl", "rtl")}
  <div id="multiline" class="input-shell input-shell--grid"><span class="input-affix input-affix--block-start">Notes</span><textarea id="notes" aria-label="Notes" rows="5">Text can grow.</textarea><span class="input-affix input-affix--block-end">Footer</span></div>
  <div id="nested-shell" class="input-shell input-shell--grid"><input aria-label="Outer field"><div class="input-affix input-affix--block-end"><input id="nested-input" aria-label="Nested control" disabled></div></div>
  <div id="legacy" class="input-shell"><span class="input-affix">@</span><input aria-label="Legacy field"></div>
  <section id="shadow-examples" style="display:flex;flex-direction:column;gap:16px;padding:8px">
    <h2>Opt-in shadow focus</h2>
    <button id="shadow" class="btn look-ring-shadow@focus-visible shadow:1x inset-shadow:1x shadow-outline-color:[#185abc] shadow-outline-offset-color:[#fff]">Spaced ring</button>
    <button id="shadow-flat" class="btn look-ring-shadow-flat@focus-visible shadow:1x shadow-outline-color:[#185abc]">Flat ring</button>
    <div style="background:#171717;padding:8px"><button id="shadow-dark" style="background:#171717;color:white" class="btn look-ring-shadow@focus-visible shadow:1x shadow-outline-color:[#9ecbff] shadow-outline-offset-color:[#171717]">Dark surface</button></div>
    <input id="shadow-input" aria-label="Shadow input" class="look-ring-shadow@focus-visible shadow:1x shadow-outline-color:[#185abc] shadow-outline-offset-color:[#fff]">
    <input id="shadow-flat-input" aria-label="Flat shadow input" class="look-ring-shadow-flat@focus-visible shadow-outline-color:[#185abc]">
    <div id="shadow-parent" tabindex="0" class="look-ring-shadow@focus-visible shadow:1x shadow-outline-color:[#185abc]"><input id="shadow-child" aria-label="Nested shadow input" class="look-ring-shadow-flat@focus-visible shadow-outline-color:[#185abc]"></div>
    <button id="shadow-sibling" class="look-ring-shadow@focus-visible">Sibling</button>
    <button id="shadow-disabled" disabled class="look-ring-shadow@focus-visible">Native disabled</button>
    <button id="shadow-aria-disabled" aria-disabled="true" class="look-ring-shadow@focus-visible">ARIA disabled remains focusable</button>
    <button id="shadow-override" class="look-ring-shadow@focus-visible shadow-outline-width:3@focus-visible shadow-outline-offset:2@focus-visible outline-width:3@focus-visible@forced-colors outline-offset:2@focus-visible@forced-colors">Explicit geometry</button>
    <button id="shadow-reset" class="look-ring-shadow@focus-visible box-shadow:[none]@focus-visible@forced-colors">System outline survives box-shadow reset</button>
    <div style="overflow:hidden;padding:0"><button id="shadow-clipped" class="look-ring-shadow-flat@focus-visible">Clipping remains consumer-owned</button></div>
    ${focusOverrides}
    <label id="proxy" class="look-ring@[&:has(>:is(input,textarea,select):focus-visible)]"><input id="proxy-input" class="sr-only" type="checkbox">Existing proxy</label>
  </section>
  <section id="integration" class="stack-column gap:4">
    <article data-framework="astro" class="material-surface p:4" style="background:#fff;color:#171717"><h2>Local Astro card</h2><button class="btn look-ring-shadow-flat@focus-visible" style="background:#185abc;color:white">Astro button</button><div class="progress"><div class="progress-indicator" style="inline-size:40%"></div></div></article>
    <div data-framework="react" class="material-surface p:4" style="background:#171717;color:white"><strong>Local React card</strong><div><button class="btn look-ring-shadow-flat@focus-visible" style="background:#9ecbff;color:#171717">React button</button></div><div class="progress"><span class="progress-indicator" style="inline-size:40%"></span></div></div>
  </section>
  <pre id="results"></pre>
</main>`;

function checkBrowser() {
  const node = (id: string) => document.getElementById(id)!;
  const rect = (id: string) => node(id).getBoundingClientRect();
  const style = (id: string, pseudo?: string) => getComputedStyle(node(id), pseudo);
  const near = (a: number, b: number) => Math.abs(a - b) < 1;
  const precedes = (end: number, start: number) => end <= start || Math.abs(end - start) < 0.001;
  const checks = {
    noPageOverflow: document.documentElement.scrollWidth === innerWidth,
    gridEnabled: style("ltr").display === "grid",
    legacyUnchanged: style("legacy").display === "flex" && style("legacy").height === (innerWidth >= 768 ? "32px" : "36px"),
    ltrEdges: precedes(rect("ltr-start").right, rect("ltr-input").left) && precedes(rect("ltr-input").right, rect("ltr-end").left),
    rtlEdges: precedes(rect("rtl-input").right, rect("rtl-start").left) && precedes(rect("rtl-end").right, rect("rtl-input").left),
    logicalColumnOrder: ["ltr", "rtl"].every((direction) => ["start", "input", "end"].every((part, index) => style(`${direction}-${part}`).gridColumnStart === String(index + 1))),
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

function focusState(id: string) {
  const element = document.getElementById(id)!;
  const value = getComputedStyle(element);
  const bounds = element.getBoundingClientRect();
  return {
    focused: document.activeElement === element,
    visible: element.matches(":focus-visible"),
    outline: value.outlineStyle,
    width: value.outlineWidth,
    offset: value.outlineOffset,
    color: value.outlineColor,
    shadow: value.boxShadow,
    ring: value.getPropertyValue("--T-shadow-outline-shadow"),
    gap: value.getPropertyValue("--T-shadow-outline-offset-width").trim(),
    elevation: value.getPropertyValue("--T-shadow"),
    inset: value.getPropertyValue("--T-inset-shadow"),
    pointer: value.pointerEvents,
    bounds: { width: bounds.width, height: bounds.height },
    forced: matchMedia("(forced-colors:active)").matches,
  };
}

const pages = await browserStyles(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const query = new URL(request.url).searchParams;
    return new Response(
      `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${pages.css(query)}${pages.baseline(query)}html{font-size:16px}body{margin:0;background:white;color:#202020}main{max-width:480px}*,::before,::after{border-color:#999}button,#shadow-examples input{padding:8px;border:1px solid #999;border-radius:4px}#results{white-space:pre-wrap;overflow-wrap:anywhere}</style>${markup}<script>window.focusState=${focusState.toString()};addEventListener("load",${checkBrowser.toString()});addEventListener("resize",${checkBrowser.toString()});</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(JSON.stringify({ teacssBrowserFixture: "fragments", url: server.url.href, routes: pages.routes }));
