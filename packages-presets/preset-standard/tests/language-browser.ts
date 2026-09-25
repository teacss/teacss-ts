/** Run with Bun, then inspect window.languageResult in each browser and route. */
import { createGenerator, expandGroups } from "@teacss/core";
import { transform } from "lightningcss";
import MagicString from "magic-string";
import { transformDirectives } from "../../../packages-integrations/directives/src/transform";
import { presetStandard } from "../src";

const rootClass = "opacity:20@lang-zh-HK";
const markup = `<main>
  <p id="hk" class="opacity:20@lang-zh-HK">Exact region</p>
  <p id="zh" class="opacity:20@lang-zh">Exact language</p>
  <p id="en" class="opacity:20@lang-en">English</p>
  <p id="unknown" class="opacity:20@lang-x-product">Unknown lexical tag</p>
  <p id="not-hk" class="opacity:20@!lang-zh-HK">Negation</p>
  <section lang="en"><p id="local" lang="fr" class="opacity:20@lang-zh-HK">Local language ignored</p></section>
  <p id="duplicate" class="opacity:20@lang-zh-HK@lang-zh-hk">Repeated case-equivalent condition</p>
  <p id="different" class="opacity:20@lang-zh-HK@lang-en">Contradiction</p>
  <p id="opposite" class="opacity:20@lang-zh-HK@!lang-zh-hk">Positive and negative contradiction</p>
  <p id="cascade" class="opacity:20@lang-zh-HK opacity:80">Specificity</p>
  <p id="important" class="opacity:20!@lang-zh-HK opacity:80!">Important specificity</p>
  <div class="opacity:20@lang-zh-HK@>span"><span id="target" lang="en">Child target</span></div>
  <div class="opacity:20@+span@lang-zh-HK"></div><span id="sibling" lang="en">Sibling target</span>
  <p id="pseudo" class="opacity:20@lang-zh-HK@::before">Pseudo element</p>
  <p id="shortcut" class="language-card@lang-zh-HK">Shortcut</p>
  <p id="grouped" class="{opacity:20;outline-width:3px}@lang-zh-HK">Grouped declaration</p>
  <p id="apply" class="applied">Applied declaration</p>
  <p id="module" class="MODULE_CLASS">CSS Module</p>
  <div data-css-group="card" data-active><p id="group-a" class="opacity:20@lang-zh-HK@group-data-active/card">Group</p><p id="group-b" class="opacity:20@group-data-active/card@lang-zh-HK">Reordered group</p></div>
  <input id="peer-input" type="checkbox" checked data-css-peer="choice"><p id="peer-a" class="opacity:20@lang-zh-HK@peer-checked/choice">Peer</p><p id="peer-b" class="opacity:20@peer-checked/choice@lang-zh-HK">Reordered peer</p>
  <section id="region" lang="en" data-css-theme="forest" data-css-mode="dark">
    <p id="mode-a" class="opacity:20@lang-zh-HK@dark">Language then mode</p>
    <p id="mode-b" class="opacity:20@dark@lang-zh-HK">Mode then language</p>
    <p id="mode-no" class="opacity:20@light@lang-zh-HK">Wrong mode</p>
    <p id="mode-plain" class="opacity:20@lang-zh-HK">Region creates no language boundary</p>
    <p id="mode-pseudo" class="opacity:20@dark@lang-zh-HK@::before">Mode pseudo</p>
    <p id="theme-value" class="text-color:$color-primary@lang-zh-HK">Theme variable</p>
  </section>
  <p id="breakpoint-a" class="opacity:20@lang-zh-HK@md">Language then breakpoint</p>
  <p id="breakpoint-b" class="opacity:20@md@lang-zh-HK">Breakpoint then language</p>
  <p id="hover" class="opacity:20@lang-zh-HK@hover outline-width:3px@hover@lang-zh-HK">Hover me</p>
  <div id="hover-group" data-css-group="hover"><p id="group-hover" class="opacity:20@lang-zh-HK@group-hover/hover outline-width:3px@group-hover/hover@lang-zh-HK">Hover group</p></div>
  <pre id="results">Checking…</pre>
</main>`;

function checkBrowser(variables: boolean) {
  const root = document.documentElement;
  const element = (id: string) => document.getElementById(id)!;
  const style = (id: string, pseudo?: string) => getComputedStyle(element(id), pseudo);
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: actual === expected, actual, expected });
  const opacity = (id: string, active: boolean, label: string) => check(`${label}: ${id}`, style(id).opacity, active ? "0.2" : "1");
  for (const language of ["zh-HK", "ZH-hk", "zh", "en", "zh-Hant-HK", "x-product", "X-PRODUCT", "", " zh-HK ", "zh_HK", "zh-HK-extra", null]) {
    if (language === null) root.removeAttribute("lang");
    else root.setAttribute("lang", language);
    const tag = language?.toLowerCase();
    const hk = tag === "zh-hk";
    const label = `root lang=${JSON.stringify(language)}`;
    opacity("hk", hk, label);
    opacity("local", hk, label);
    opacity("zh", tag === "zh", label);
    opacity("en", tag === "en", label);
    opacity("unknown", tag === "x-product", label);
    opacity("not-hk", !hk, label);
    opacity("duplicate", hk, label);
    opacity("different", false, label);
    opacity("opposite", false, label);
    check(`${label}: root itself`, getComputedStyle(root).opacity, hk ? "0.2" : "1");
  }
  root.lang = "zh-HK";
  for (const id of ["target", "sibling", "shortcut", "grouped", "apply", "module", "group-a", "group-b", "peer-a", "peer-b", "mode-a", "mode-b", "mode-plain"]) opacity(id, true, "combination");
  opacity("mode-no", false, "wrong mode");
  for (const id of ["cascade", "important"]) check(`${id}: conditioned wins independent of token input order`, style(id).opacity, "0.2");
  check("grouped second declaration", style("grouped").outlineWidth, "3px");
  for (const id of ["pseudo", "mode-pseudo"]) check(`${id}: pseudo`, style(id, "::before").opacity, "0.2");
  for (const id of ["breakpoint-a", "breakpoint-b"]) opacity(id, matchMedia("(width >= 1px)").matches, "breakpoint");
  if (variables) check("theme variable inside language condition", style("theme-value").color, "rgb(1, 2, 3)");
  const inserted = document.createElement("p");
  inserted.id = "inserted";
  inserted.className = "opacity:20@lang-zh-HK";
  inserted.lang = "en";
  element("region").append(inserted);
  opacity("inserted", true, "dynamic insertion");
  element("region").setAttribute("lang", "fr");
  opacity("inserted", true, "local language mutation");
  root.lang = "en";
  for (const id of ["inserted", "group-a", "group-b", "peer-a", "peer-b", "mode-a", "mode-b", "mode-plain", "target", "sibling", "shortcut", "apply", "module"]) opacity(id, false, "root switch");
  check("root switch leaves theme marker unchanged", element("region").getAttribute("data-css-theme"), "forest");
  check("root switch leaves mode marker unchanged", element("region").getAttribute("data-css-mode"), "dark");
  root.lang = "zh-HK";
  element("region").setAttribute("data-css-mode", "light");
  opacity("mode-a", false, "mode switch");
  opacity("mode-b", false, "mode switch");
  opacity("mode-no", true, "mode switch");
  opacity("mode-plain", true, "mode switch keeps language");
  element("region").setAttribute("data-css-theme", "missing");
  opacity("mode-plain", true, "theme switch keeps language");
  (element("peer-input") as HTMLInputElement).checked = false;
  opacity("peer-a", false, "peer no longer checked");
  opacity("peer-b", false, "peer no longer checked");
  root.removeAttribute("lang");
  opacity("inserted", false, "root language removed");
  opacity("not-hk", true, "negation after removal");
  root.lang = "zh-HK";
  opacity("inserted", true, "root language restored");
  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  element("results").textContent = JSON.stringify(report, null, 2);
  return report;
}

const pages = new Map<string, string>();
for (const [path, preflight, minify, optimized, generationPreflights] of [
  ["/", true, false, false, true],
  ["/on-demand", "on-demand", false, false, true],
  ["/no-preflight", false, false, false, false],
  ["/minified", true, true, false, true],
  ["/optimized", true, false, true, true],
  ["/optimized-no-preflight", false, false, true, false],
  ["/generation-no-preflight", true, false, false, false],
] as const) {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight })],
    shortcuts: { "language-card": "opacity:20" },
    configResolved(config) {
      config.theme = { breakpoint: { md: "1px" }, semanticColors: { primary: "black" }, themes: { forest: { semanticColors: { primary: "rgb(1 2 3)" } } } };
    },
  });
  const applied = new MagicString(".applied { @apply opacity:20@lang-zh-HK; }");
  await transformDirectives(applied, generator, {}, "language.css");
  const module = new MagicString(".local { @apply opacity:20@lang-zh-HK; }");
  await transformDirectives(module, generator, {}, "language.module.css");
  const compiledModule = transform({ filename: "language.module.css", code: Buffer.from(module.toString()), cssModules: true, minify: optimized });
  const moduleName = compiledModule.exports!.local.name;
  const body = expandGroups(markup.replace("MODULE_CLASS", moduleName));
  let css = (await generator.generate(`${rootClass} ${body}`, { minify, preflights: generationPreflights })).css + applied + compiledModule.code.toString();
  if (optimized) css = transform({ filename: "language.css", code: Buffer.from(css), minify: true }).code.toString();
  pages.set(
    path,
    `<!doctype html><html lang="zh-HK" data-css-mode="light" class="${rootClass}"><meta charset="utf-8"><title>TeaCSS root language assertions</title><style>${css}main{padding:24px}#pseudo::before,#mode-pseudo::before{content:"probe"}:where(#grouped,#hover,#group-hover){outline-style:solid;outline-width:0}#results{white-space:pre-wrap}</style>${body}<script>window.languageResult=(${checkBrowser.toString()})(${!!preflight && generationPreflights});</script></html>`,
  );
}
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    return new Response(pages.get(new URL(request.url).pathname) ?? "Not found", { headers: { "content-type": "text/html" } });
  },
});
console.log(`Language assertions: ${server.url} (routes: ${[...pages.keys()].join(", ")})`);
