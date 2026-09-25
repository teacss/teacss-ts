// Run with Bun; every route reports computed-style assertions in #results and
// window.shadowThemeResult. No browser-specific shadow serialization is assumed.
import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import MagicString from "magic-string";
import { transformDirectives } from "../../../packages-integrations/directives/src/transform";
import { presetStandard, type Theme } from "../src";

const markup = `<main>
  <p id="root" class="shadow:card">Root theme</p>
  <p id="inset" class="inset-shadow:card">Inset</p>
  <p id="text" class="text-shadow:card">Text</p>
  <section id="outer" data-css-theme="forest" class="shadow:card">
    <p id="plain" class="shadow:card">Forest descendant</p>
    <p id="partial" data-css-theme="partial" class="shadow:card">Missing key falls back to base</p>
    <p id="unknown" data-css-theme="unknown" class="shadow:card">Unknown identity</p>
    <p id="empty" data-css-theme="" class="shadow:card">Neutral identity</p>
    <p id="mode" data-css-mode="light" class="shadow:card">Mode-only boundary</p>
    <p id="mode-unknown" data-css-mode="unknown" class="shadow:card">Unknown mode boundary</p>
    <p id="mode-empty" data-css-mode="" class="shadow:card">Empty mode boundary</p>
    <p id="alias" class="night shadow:card">Mode alias boundary</p>
    <p id="ambiguous" class="night day shadow:card">Ambiguous mode aliases</p>
    <div id="boundary"><p id="boundary-child" class="shadow:card">Dynamic boundary</p></div>
  </section>
  <div id="color-parent" class="shadow:card shadow-color:[lime]"><p id="color-child" class="shadow:card">Local color never inherits</p><p id="no-shadow-child">Slots never inherit</p></div>
  <p id="local-colors" class="shadow:card inset-shadow:card text-shadow:card shadow-color:[lime] inset-shadow-color:[cyan] text-shadow-color:[magenta]">All local colors</p>
  <p id="variable" class="shadow:$shadow-card shadow-color:[lime]" style="--shadow-card:0 0 33px purple">Raw application variable</p>
  <p id="named-variable" class="shadow:card" style="--shadow-card:0 0 33px purple">Named template</p>
  <p id="template-variable" class="shadow:variable">Theme variable dependency</p>
  <p id="template-variable-color" class="shadow:variable shadow-color:[lime]">Local color replaces variable channels</p>
  <p id="full" class="shadow:card box-shadow:[0_0_44px_purple]">Full replacement</p>
  <p id="none" class="shadow:none">None</p>
  <p id="raw-condition" data-active class="shadow:card shadow:[0_0_7px_purple]@data-active">Raw conditional replacement</p>
  <p id="named-condition" data-active class="shadow:[0_0_7px_purple] shadow:card@data-active">Named conditional replacement</p>
  <p id="raw-media" class="shadow:card shadow:[0_0_7px_purple]@md">Raw media replacement</p>
  <p id="named-media" class="shadow:[0_0_7px_purple] shadow:card@md">Named media replacement</p>
  <p id="raw-important" data-active class="shadow:card@data-active shadow:[0_0_7px_purple]!">Important raw</p>
  <p id="named-important" data-active class="shadow:[0_0_7px_purple]@data-active shadow:card!">Important named</p>
  <p id="mode-condition" class="shadow:card@dark@md">Nested mode scope</p>
  <p id="repeated-mode" class="shadow:card@dark@dark">Repeated mode</p>
  <p id="opposed-mode" class="shadow:card@dark@light">Opposed mode</p>
  <p id="text-global" data-active class="text-shadow:card text-shadow:initial@data-active">Text global</p>
  <div class="shadow:card@>span"><span id="child-target" data-css-theme="forest">Child target</span></div>
  <div class="shadow:card@+span"></div><span id="sibling-target" data-css-theme="forest">Sibling target</span>
  <p id="pseudo" data-css-theme="forest" class="shadow:card@::before">Pseudo</p>
  <div data-css-group data-active><section data-css-theme="forest"><p id="group" class="shadow:card@group-data-active">Ancestor outside scope</p></section></div>
  <input checked type="checkbox" data-css-peer><p id="peer" data-css-theme="forest" class="shadow:card@peer-checked">Peer outside scope</p>
  <p id="shortcut" data-active class="shadow-card@data-active">Shortcut</p>
  <div class="shadow-child"><span id="shortcut-target" data-css-theme="forest">Shortcut target</span></div>
  <p id="applied" data-active class="applied">Applied</p>
  <p id="applied-pseudo" data-css-theme="forest" class="applied-pseudo">Applied pseudo</p>
  <p id="hover" class="shadow:card shadow:[0_0_7px_purple]@hover@md">Hover after automated assertions</p>
  <pre id="results">Checking…</pre>
</main>`;

function checkBrowser(publicVariables: boolean) {
  const element = (id: string) => document.getElementById(id)!;
  const style = (id: string, pseudo?: string) => getComputedStyle(element(id), pseudo);
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: actual === expected, actual, expected });
  const reference = document.createElement("i");
  document.body.append(reference);
  const expected = (property: "boxShadow" | "textShadow", value: string) => {
    reference.style[property] = value;
    return getComputedStyle(reference)[property];
  };
  const box = (id: string, outer: string, inset = "0 0 #0000", pseudo?: string) => check(`${id}${pseudo ?? ""}: box`, style(id, pseudo).boxShadow, expected("boxShadow", `${inset},0 0 #0000,0 0 #0000,${outer}`));
  const text = (id: string, value: string) => check(`${id}: text`, style(id).textShadow, expected("textShadow", value));
  const ocean = "0 0 20px blue,0 0 30px green";
  const forest = "0 0 10px orange";
  const base = "0 0 2px red";
  box("root", ocean);
  box("inset", "0 0 #0000", "inset 0 0 21px blue");
  text("text", "0 0 22px blue");
  for (const id of ["outer", "plain", "boundary-child"]) box(id, forest);
  for (const id of ["partial", "unknown", "empty"]) box(id, base);
  for (const id of ["mode", "mode-unknown", "mode-empty", "alias", "ambiguous"]) box(id, ocean);
  box("color-parent", "0 0 20px lime,0 0 30px lime");
  box("color-child", ocean);
  check("slots do not inherit", style("no-shadow-child").boxShadow, "none");
  box("local-colors", "0 0 20px lime,0 0 30px lime", "inset 0 0 21px cyan");
  text("local-colors", "0 0 22px magenta");
  box("variable", "0 0 33px purple");
  box("named-variable", ocean);
  box("template-variable", publicVariables ? "0 0 24px cyan" : "0 0 24px pink");
  box("template-variable-color", "0 0 24px lime");
  check("full box-shadow replaces composer", style("full").boxShadow, expected("boxShadow", "0 0 44px purple"));
  box("none", "0 0 #0000");
  for (const id of ["raw-condition", "raw-media", "raw-important"]) box(id, "0 0 7px purple");
  for (const id of ["named-condition", "named-media", "named-important", "mode-condition", "repeated-mode", "shortcut", "applied"]) box(id, ocean);
  check("opposed mode never matches", style("opposed-mode").boxShadow, "none");
  text("text-global", "none");
  for (const id of ["child-target", "sibling-target", "group", "peer", "shortcut-target"]) box(id, forest);
  box("pseudo", forest, "0 0 #0000", "::before");
  box("applied-pseudo", forest, "0 0 #0000", "::before");

  // Marker addition/removal and identity changes must synchronously invalidate
  // both the scope selection and all descendant computed templates.
  for (const name of ["ocean", "partial", "", "missing", "forest"]) {
    element("boundary").setAttribute("data-css-theme", name);
    box("boundary-child", name === "ocean" ? ocean : name === "forest" ? forest : base);
  }
  element("boundary").removeAttribute("data-css-theme");
  box("boundary-child", forest);
  element("boundary").setAttribute("data-css-mode", "light");
  box("boundary-child", ocean);
  element("boundary").removeAttribute("data-css-mode");
  box("boundary-child", forest);
  element("boundary").className = "night";
  box("boundary-child", ocean);
  element("boundary").className = "";
  box("boundary-child", forest);

  document.documentElement.setAttribute("data-css-theme", "forest");
  for (const id of ["root", "mode", "mode-unknown", "mode-empty", "alias", "ambiguous"]) box(id, forest);
  box("inset", "0 0 #0000", "inset 0 0 3px red");
  text("text", "0 0 4px red");
  box("color-parent", "0 0 10px lime");
  document.documentElement.setAttribute("data-css-theme", "");
  box("root", base);
  box("plain", forest);
  box("mode", base);
  document.documentElement.setAttribute("data-css-theme", "unknown");
  box("root", base);
  document.documentElement.removeAttribute("data-css-theme");
  box("root", base);
  document.documentElement.setAttribute("data-css-theme", "ocean");
  document.documentElement.setAttribute("data-css-mode", "light");
  box("root", ocean);
  check("mode condition turns off", style("mode-condition").boxShadow, "none");
  box("template-variable", publicVariables ? "0 0 24px blue" : "0 0 24px pink");
  document.documentElement.setAttribute("data-css-mode", "dark");
  box("mode-condition", ocean);
  element("raw-condition").removeAttribute("data-active");
  box("raw-condition", ocean);
  element("named-condition").removeAttribute("data-active");
  box("named-condition", "0 0 7px purple");
  element("text-global").removeAttribute("data-active");
  text("text-global", "0 0 22px blue");
  reference.remove();

  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  element("results").textContent = JSON.stringify(report, null, 2);
  return report;
}

/** After page assertions, hover #hover and call with true; move away and call
 * with false. The browser runner must supply the actual pointer transition. */
function checkHover(hovered: boolean) {
  const target = document.getElementById("hover")!;
  const reference = document.createElement("i");
  reference.style.boxShadow = `0 0 #0000,0 0 #0000,0 0 #0000,${hovered ? "0 0 7px purple" : "0 0 20px blue,0 0 30px green"}`;
  document.body.append(reference);
  const actual = getComputedStyle(target).boxShadow;
  const expected = getComputedStyle(reference).boxShadow;
  reference.remove();
  return { passed: actual === expected, actual, expected };
}

const theme: Theme = {
  breakpoint: { md: "1px" },
  shadow: { card: ["0 0 2px red"], variable: ["0 0 4px rgb(var(--color-shadow))"], none: ["0 0 #0000"] },
  insetShadow: { card: ["inset 0 0 3px red"] },
  textShadow: { card: ["0 0 4px red"] },
  semanticColors: { shadow: "255 0 0" },
  themes: {
    ocean: {
      shadow: { card: ["0 0 20px blue", "0 0 30px green"], variable: ["0 0 24px rgb(var(--color-shadow))"] },
      insetShadow: { card: ["inset 0 0 21px blue"] },
      textShadow: { card: ["0 0 22px blue"] },
      semanticColors: { shadow: "0 0 255" },
      modes: { dark: { semanticColors: { shadow: "0 255 255" } } },
    },
    forest: { shadow: { card: ["0 0 10px orange"] } },
    partial: { radius: { md: "4px" } },
  },
};

const pages = new Map<string, string>();
for (const [path, preflight, minify, optimized, layers, prefix, generationPreflights] of [
  ["/", true, false, false, false, "T-", true],
  ["/on-demand", "on-demand", false, false, false, "T-", true],
  ["/minified", true, true, false, false, "T-", true],
  ["/optimized", true, false, true, false, "T-", true],
  ["/no-preflight", false, false, false, false, "T-", true],
  ["/optimized-no-preflight", false, false, true, false, "T-", true],
  ["/generation-no-preflight", true, false, false, false, "T-", false],
  ["/layers", true, false, false, true, "T-", true],
  ["/custom-prefix", "on-demand", false, true, false, "app-", true],
] as const) {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight, variablePrefix: prefix, modeSelectors: { dark: ".night", light: ".day" } })],
    shortcuts: { "shadow-card": "shadow:card", "shadow-child": "shadow:card@>span" },
    outputToCssLayers: layers,
    configResolved(config) {
      config.theme = theme;
    },
  });
  const applied = new MagicString(".applied { @apply shadow:card@data-active; } .applied-pseudo { @apply shadow:card@::before; }");
  await transformDirectives(applied, generator, {}, "shadow-theme.css");
  // Generate twice to also exercise cached utility dependency discovery.
  await generator.generate(markup, { minify, preflights: generationPreflights });
  let css = (await generator.generate(markup, { minify, preflights: generationPreflights })).css + applied;
  if (optimized) css = transform({ filename: "shadow-theme.css", code: Buffer.from(css), minify: true }).code.toString();
  const publicVariables = !!preflight && generationPreflights;
  const applicationVariables = publicVariables ? "" : ":root{--color-shadow:255 192 203}";
  pages.set(
    path,
    `<!doctype html><html data-css-theme="ocean" data-css-mode="dark"><meta charset="utf-8"><title>TeaCSS shadow theme assertions</title><style>${css}${applicationVariables}main{padding:24px}#pseudo::before,#applied-pseudo::before{content:"probe"}#results{white-space:pre-wrap}</style>${markup}<script>window.shadowThemeResult=(${checkBrowser.toString()})(${publicVariables});window.checkShadowHover=${checkHover.toString()};</script></html>`,
  );
}
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    return new Response(pages.get(new URL(request.url).pathname) ?? "Not found", { headers: { "content-type": "text/html" } });
  },
});
console.log(`Shadow theme assertions: ${server.url} (routes: ${[...pages.keys()].join(", ")})`);
