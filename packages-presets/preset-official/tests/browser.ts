// Run with Bun, open the printed localhost URL, then emulate forced colors and
// reload. This fixture checks real layout without adding a browser dependency.
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";
import { checkStateSizing, stateSizingMarkup } from "./state-sizing-browser-fixture";

const markup = `
<h1>Official preset browser regressions</h1>
<section>
  <label>Radio <input id="radio-dot" type="radio" checked class="radio bg-color:current@::before"></label>
  <label>RTL radio <input id="radio-rtl-dot" dir="rtl" type="radio" checked class="radio bg-color:current@::before"></label>
  <label>Resized radio <input id="radio-wide-dot" type="radio" checked class="radio w:8 h:8 border-width:2 bg-color:current@::before"></label>
  <button id="radio-aria-dot" type="button" role="radio" aria-label="ARIA radio" aria-checked="true" class="radio bg-color:current@::before bg-color:Canvas@forced-colors@[&:not(input)] border-color:CanvasText@forced-colors@[&:not(input)] bg-color:CanvasText@forced-colors@[&:not(input)]@::before"></button>
  <button id="checkbox-aria-mark" type="button" role="checkbox" aria-label="ARIA checkbox" aria-checked="true" class="checkbox bg-color:current@::after bg-color:Canvas@forced-colors@[&:not(input)] border-color:CanvasText@forced-colors@[&:not(input)] bg-color:CanvasText@forced-colors@[&:not(input)]@::after"></button>
  <button id="checkbox-aria-mixed" type="button" role="checkbox" aria-label="ARIA mixed checkbox" aria-checked="mixed" class="checkbox bg-color:current@::after bg-color:Canvas@forced-colors@[&:not(input)] border-color:CanvasText@forced-colors@[&:not(input)] bg-color:CanvasText@forced-colors@[&:not(input)]@::after"></button>
</section>
<section>
  <label>Default <input id="default" type="checkbox" checked class="toggle bg-color:current@::before"></label>
  <label>Wide <input id="wide" type="checkbox" checked class="toggle w:16 bg-color:current@::before"></label>
  <label>Tall <input id="tall" type="checkbox" checked class="toggle w:20 h:8 border-width:2 bg-color:current@::before"></label>
  <label>RTL <input id="rtl" dir="rtl" type="checkbox" checked class="toggle w:16 bg-color:current@::before"></label>
  <label>Off <input id="off" type="checkbox" class="toggle bg-color:current@::before"></label>
  <button id="switch-on" type="button" role="switch" aria-label="On switch" aria-checked="true" class="toggle w:16 bg-color:current@::before"></button>
  <button id="switch-off" type="button" role="switch" aria-label="Off switch" aria-checked="false" class="toggle w:16 bg-color:current@::before"></button>
</section>
<section dir="rtl">
  <label dir="ltr">Nested LTR <input id="nested-ltr" type="checkbox" checked class="toggle w:16 bg-color:current@::before"></label>
  <div class="indicator"><span id="indicator-self" dir="rtl" class="indicator-item">RTL</span></div>
  <div class="indicator"><span id="indicator-ltr" dir="ltr" class="indicator-item">LTR</span></div>
  <div class="indicator"><span id="indicator-start" dir="rtl" class="indicator-item indicator-item--start">Start</span></div>
</section>
<details open class="collapse">
  <summary class="collapse-title">Outer open <span id="outer-icon" class="collapse-icon chevron-down"></span></summary>
  <div class="collapse-content">
    <details class="collapse">
      <summary class="collapse-title">Inner closed <span id="inner-icon" class="collapse-icon chevron-down"></span></summary>
      <div class="collapse-content">Inner content</div>
    </details>
  </div>
</details>
<section>
  <div class="dropdown dropdown--end dropdown--top">
    Outer
    <div id="outer-panel" class="dropdown-content">
      <div class="dropdown">Inner <div id="inner-panel" class="dropdown-content">Default alignment</div></div>
    </div>
  </div>
  <div id="card" class="card card--side flex-direction:column@[.card&]">Conditional utility override</div>
</section>
<section>
  <label id="dropzone" class="dropzone"><input id="dropzone-input" type="file" class="dropzone-input">Upload document</label>
  <label id="proxy-outer" class="look-ring@[&:has(>:is(input,textarea,select):focus-visible)]">Outer
    <span id="proxy-inner" class="look-ring@[&:has(>:is(input,textarea,select):focus-visible)]"><input id="proxy-input" type="checkbox" class="sr-only">Nested input</span>
  </label>
  <label id="floating-empty" class="floating-label"><span>Workspace</span><input class="input" placeholder="acme-inc"></label>
  <label id="floating-disabled" class="floating-label"><span>Disabled workspace</span><input class="input" placeholder="acme-inc" disabled></label>
  <label id="floating-filled" class="floating-label"><span>Saved workspace</span><input class="input" placeholder="acme-inc" value="Acme"></label>
  <div id="bounded" class="overlay-bounds">Bounded surface</div>
</section>
<section>
  <div class="rating" role="radiogroup" aria-label="Regression rating">
    <input id="rating-checked" type="radio" name="rating" aria-label="One" checked>
    <input id="rating-unchecked" type="radio" name="rating" aria-label="Two" class="content:empty@::before d:block@::before w:100%@::before h:100%@::before bg-color:current@::before clip-path:[circle(40%)]@::before d:none@forced-colors@::before">
  </div>
  <article class="article"><ul id="prose-ul"><li>Unordered</li></ul><ol id="prose-ol"><li>Ordered</li></ol><a id="prose-link" href="#results">Read results</a></article>
</section>
<section style="display:block">
  <h2>Radius inheritance (inspect the native 60% fill in each engine)</h2>
  <span id="radius-one-reference" class="rd:1x"></span><span id="radius-four-reference" class="rd:4x"></span>
  <div class="rd:0"><div id="skeleton-first" class="skeleton w:10 bg-color:neutral-150"></div><div class="skeleton w:10 bg-color:neutral-150"></div><div id="skeleton-last" class="skeleton w:10 bg-color:neutral-150"></div></div>
  <div class="rd:4x" dir="rtl"><div id="skeleton-rtl" class="skeleton w:10 bg-color:neutral-150"></div></div>
  <div id="skeleton-override" class="skeleton rd:4x w:10 bg-color:neutral-150"></div>
  <div style="display:grid;gap:12px;max-width:240px">
    <progress id="progress-native-square" aria-label="Native square progress" class="progress rd:0 bg-color:neutral-150 bg-color:neutral-150@[&::-webkit-progress-bar] bg-color:primary-900@[&::-webkit-progress-value] bg-color:primary-900@[&::-moz-progress-bar]" max="100" value="60"></progress>
    <progress id="progress-native-rounded" aria-label="Native rounded progress" class="progress rd:4x bg-color:neutral-150 bg-color:neutral-150@[&::-webkit-progress-bar] bg-color:primary-900@[&::-webkit-progress-value] bg-color:primary-900@[&::-moz-progress-bar]" max="100" value="60" dir="rtl"></progress>
    <div id="progress-custom-square" aria-label="Custom square progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="60" role="progressbar" class="progress rd:0 bg-color:neutral-150"><span id="progress-custom-square-fill" class="progress-indicator w:3/5 bg-color:primary-900"></span></div>
    <div id="progress-custom-rounded" aria-label="Custom rounded progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="60" role="progressbar" class="progress rd:4x bg-color:neutral-150"><span id="progress-custom-rounded-fill" class="progress-indicator w:3/5 bg-color:primary-900"></span></div>
  </div>
</section>
<div class="sheet-fixtures" aria-hidden="true">
  <div id="sheet-end" dir="rtl" class="sheet sheet--inline-end d:block transition:none"></div>
  <div id="sheet-start" dir="rtl" class="sheet sheet--inline-start d:block transition:none"></div>
  <dialog id="sheet-open" open dir="rtl" class="sheet sheet--inline-end transition:none"></dialog>
</div>
${stateSizingMarkup}
<pre id="results" role="status">Checking…</pre>`;

async function checkBrowser() {
  const element = (id: string) => document.getElementById(id)!;
  const style = (id: string, pseudo?: string) => getComputedStyle(element(id), pseudo);
  const results: { name: string; passed: boolean }[] = [];
  const check = (name: string, passed: boolean) => results.push({ name, passed });
  const forcedColors = matchMedia("(forced-colors: active)").matches;
  const cornersMatch = (id: string, expected: string) => [style(id).borderTopLeftRadius, style(id).borderTopRightRadius, style(id).borderBottomRightRadius, style(id).borderBottomLeftRadius].every((corner) => corner === expected);

  function radioCentered(id: string) {
    const control = style(id);
    const dot = style(id, "::before");
    const innerWidth = Number.parseFloat(control.width) - Number.parseFloat(control.borderLeftWidth) - Number.parseFloat(control.borderRightWidth);
    const innerHeight = Number.parseFloat(control.height) - Number.parseFloat(control.borderTopWidth) - Number.parseFloat(control.borderBottomWidth);
    return (
      dot.position === "absolute" &&
      dot.translate === (control.direction === "rtl" ? "50% -50%" : "-50% -50%") &&
      dot.scale === "1" &&
      Math.abs(Number.parseFloat(dot.insetInlineStart) - innerWidth / 2) < 0.1 &&
      Math.abs(Number.parseFloat(dot.top) - innerHeight / 2) < 0.1 &&
      Math.abs(Number.parseFloat(dot.width) - (innerWidth - Number.parseFloat(control.paddingLeft) * 2)) < 0.1 &&
      Math.abs(Number.parseFloat(dot.height) - (innerHeight - Number.parseFloat(control.paddingTop) * 2)) < 0.1
    );
  }

  // Computed translate retains percentages. Resolve its linear px/% terms
  // against the thumb's reference box to measure the painted end gap.
  function thumbTravel(id: string) {
    const thumb = style(id, "::before");
    const x = thumb.translate
      .replace(/\s+0px$/, "")
      .replace(/calc\((.*)\)/, "$1")
      .replace(/\s+/g, "");
    const terms = x.match(/[+-]?[\d.]+(?:px|%)/g) ?? [];
    return terms.reduce((sum, term) => sum + Number.parseFloat(term) * (term.endsWith("%") ? Number.parseFloat(thumb.width) / 100 : 1), 0);
  }

  function reachesEnd(id: string) {
    const track = style(id);
    const thumb = style(id, "::before");
    const innerWidth = Number.parseFloat(track.width) - Number.parseFloat(track.borderLeftWidth) - Number.parseFloat(track.borderRightWidth);
    const gap = innerWidth - Number.parseFloat(thumb.insetInlineStart) - Number.parseFloat(thumb.width) - Math.abs(thumbTravel(id));
    return Math.abs(gap - 2) < 0.1;
  }

  if (forcedColors) {
    check("ARIA radio mark contrasts with its surface", style("radio-aria-dot", "::before").backgroundColor !== style("radio-aria-dot").backgroundColor);
    check("ARIA checkbox mark contrasts with its surface", style("checkbox-aria-mark", "::after").backgroundColor !== style("checkbox-aria-mark").backgroundColor);
    check("ARIA mixed mark contrasts with its surface", style("checkbox-aria-mixed", "::after").backgroundColor !== style("checkbox-aria-mixed").backgroundColor);
    check("radio restores native forced-color appearance", style("radio-dot").appearance === "auto" && style("radio-dot", "::before").display === "none");
    check("native checked fallback", style("default").appearance === "auto" && style("default", "::before").display === "none");
    check("native unchecked fallback", style("off").appearance === "auto" && style("off", "::before").display === "none");
    check("ARIA thumb remains outlined", style("switch-on", "::before").borderTopWidth === "1px" && style("switch-off", "::before").borderTopWidth === "1px");
  } else {
    check("radio dot stays center-flex with its responsive inset", radioCentered("radio-dot"));
    check("RTL radio dot stays center-flex", radioCentered("radio-rtl-dot"));
    check("resized radio dot follows its control and border", radioCentered("radio-wide-dot"));
    check("default thumb reaches end", reachesEnd("default"));
    check("wide thumb reaches end", reachesEnd("wide"));
    check("height and border overrides", reachesEnd("tall"));
    check("RTL thumb reaches end", reachesEnd("rtl") && thumbTravel("rtl") < 0);
    check("nested LTR thumb reaches end", reachesEnd("nested-ltr") && thumbTravel("nested-ltr") > 0);
    check("unchecked thumb stays at start", thumbTravel("off") === 0);
  }
  check("ARIA radio dot stays center-flex", radioCentered("radio-aria-dot"));
  check("ARIA checked thumb reaches end", reachesEnd("switch-on"));
  check("ARIA unchecked thumb stays at start", thumbTravel("switch-off") === 0);
  check("indicator self RTL", style("indicator-self").translate === "-50% -50%");
  check("indicator nested LTR", style("indicator-ltr").translate === "50% -50%");
  check("indicator modifier wins", style("indicator-start").translate === "50% -50%");
  check("outer collapse rotates", style("outer-icon").rotate === "180deg");
  check("inner closed collapse stays closed", style("inner-icon").rotate === "none");
  check("outer dropdown aligns to end/top", style("outer-panel").insetInlineEnd === "0px" && Number.parseFloat(style("outer-panel").top) < 0);
  check("nested dropdown keeps default alignment", style("inner-panel").insetInlineStart === "0px" && Number.parseFloat(style("inner-panel").top) >= 0);
  check("conditional utility overrides modifier", style("card").flexDirection === "column");
  check("RTL inline-end sheet offsets 4px outward", Number.parseFloat(style("sheet-end").marginLeft) === -4);
  check("RTL inline-start sheet offsets 4px outward", Number.parseFloat(style("sheet-start").marginRight) === -4);
  check("RTL open sheet stays in place", Number.parseFloat(style("sheet-open").marginLeft) === 0 && element("sheet-open").getBoundingClientRect().left === 0);
  element("dropzone-input").focus();
  check("hidden file input exposes wrapper focus", element("dropzone-input").matches(":focus-visible") && style("dropzone").outlineStyle === "auto");
  element("proxy-input").focus();
  check("focus proxy belongs only to the direct owner", style("proxy-inner").outlineStyle === "auto" && style("proxy-outer").outlineStyle === "none");
  check("empty floating label remains visible", getComputedStyle(element("floating-empty").querySelector("span")!).opacity === "1");
  check("disabled floating label remains visible", getComputedStyle(element("floating-disabled").querySelector("span")!).opacity === "1");
  check("empty placeholder does not overlap the label", getComputedStyle(element("floating-empty").querySelector("input")!, "::placeholder").opacity === "0");
  element("floating-empty").querySelector("input")!.focus();
  check("focused placeholder is available", getComputedStyle(element("floating-empty").querySelector("input")!, "::placeholder").opacity === "1");
  check("filled label stays unscaled", getComputedStyle(element("floating-filled").querySelector("span")!).scale === "none");
  check("overlays share viewport bounds", Number.parseFloat(style("bounded").maxWidth) === innerWidth - 32 && Number.parseFloat(style("bounded").maxHeight) === innerHeight - 32 && style("bounded").overflowY === "auto");
  check("rating choices remain visible", style("rating-unchecked").opacity === (forcedColors ? "1" : "0.8"));
  if (forcedColors) check("rating restores native controls", style("rating-checked").appearance === "auto" && style("rating-unchecked", "::before").display === "none");
  element("rating-unchecked").focus();
  check("rating focus is not faded or clipped", style("rating-unchecked").opacity === "1" && style("rating-unchecked").clipPath === "none" && style("rating-unchecked").outlineStyle === "auto");
  check("article restores unordered markers", style("prose-ul").listStyleType === "disc");
  check("article restores ordered markers", style("prose-ol").listStyleType === "decimal");
  check("article restores link underlines", style("prose-link").textDecorationLine === "underline");
  const smallRadius = style("radius-one-reference").borderTopLeftRadius;
  const largeRadius = style("radius-four-reference").borderTopLeftRadius;
  check(
    "skeleton corners ignore siblings, parent radius and RTL",
    ["skeleton-first", "skeleton-last", "skeleton-rtl"].every((id) => cornersMatch(id, smallRadius)),
  );
  check("skeleton explicit radius wins", largeRadius !== smallRadius && cornersMatch("skeleton-override", largeRadius));
  check("native progress roots accept square and rounded overrides", cornersMatch("progress-native-square", "0px") && cornersMatch("progress-native-rounded", largeRadius));
  check("custom progress fill inherits both root radii", cornersMatch("progress-custom-square-fill", "0px") && cornersMatch("progress-custom-rounded-fill", largeRadius));
  results.push(...(await checkStateSizing()));
  element("results").textContent = JSON.stringify({ forcedColors, passed: results.every((result) => result.passed), results }, null, 2);
}

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
const { css } = await generator.generate(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch() {
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><title>Official preset regressions</title>
      <style>${css}
      body{padding:24px;font:16px system-ui} section{display:flex;gap:24px;align-items:center;margin:32px 0}
      label{display:flex;gap:8px;align-items:center}.sheet-fixtures{visibility:hidden;pointer-events:none}
      .indicator{min-width:100px} section:has(.dropdown){margin-top:100px}
      pre{margin-top:80px;font-size:12px} *,*::before{transition:none!important}
      </style>${markup}<script>${checkStateSizing.toString()};(${checkBrowser.toString()})();</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(`Official preset browser regressions: ${server.url}`);
