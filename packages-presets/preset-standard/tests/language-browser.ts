/** Run with Bun, then inspect window.languageResult in each browser and route. */
import { createGenerator, expandGroups } from "@teacss/core";
import { transform } from "lightningcss";
import MagicString from "magic-string";
import { transformDirectives } from "../../../packages-integrations/directives/src/transform";
import { presetStandard } from "../src";

const languages = [
  ["zh", "zh"],
  ["regional", "zh-cn"],
  ["script", "zh-hans"],
  ["script-region", "zh-hans-cn"],
  ["extlang", "zh-cmn-hans-cn"],
  ["en", "en"],
  ["numeric-region", "es-419"],
  ["numeric-variant", "de-1901"],
  ["variants", "sl-rozaj-biske"],
  ["extension", "en-us-u-ca-gregory"],
  ["transform-extension", "de-t-en"],
  ["multiple-extensions", "en-a-aaa-b-bbb"],
  ["private-subtag", "en-x-acme"],
  ["private", "x-teacss"],
  ["grandfathered", "i-klingon"],
  ["grandfathered-region", "zh-min-nan"],
  ["four-letter-primary", "abcd"],
  ["long-primary", "abcde"],
  ["unknown", "qaa"],
  ["uppercase", "ZH"],
  ["uppercase-region", "zh-CN"],
  ["mixed-script", "zh-Hans"],
  ["mixed-script-region", "zh-Hans-CN"],
  ["mixed-extension", "en-US-u-ca-gregory"],
  ["uppercase-private", "X-TEACSS"],
  ["uppercase-grandfathered", "I-KLINGON"],
] as const;
const copyLanguages = ["zh", "zh-CN", "zh-Hans", "zh-Hans-CN"];
const rootClass = "opacity:20@lang-zh opacity:40@lang-zh-CN";
const markup = `<main>
  ${languages.map(([id, language]) => `<p id="${id}" class="opacity:20@lang-${language}">${language}</p>`).join("\n  ")}
  <p id="uppercase-prefix" class="opacity:20@Lang-zh">Unsupported uppercase prefix</p>
  <p id="not-zh" class="opacity:20@!lang-zh">Negation</p>
  <p id="not-regional" class="opacity:20@!lang-zh-CN">Exact region negation</p>
  <button type="button">${copyLanguages.map((language) => `<span id="copy-${language}" lang="${language}" aria-expanded="true" class="d:none!@!lang-${language} d:flex@aria-expanded">${language}</span>`).join("")}</button>
  <section lang="en"><p id="local" lang="fr" class="opacity:20@lang-zh">Local language ignored</p></section>
  <section lang="zh"><p id="local-regional" lang="en" class="opacity:20@lang-zh-cn">Local base language ignored</p></section>
  <p id="duplicate" class="opacity:20@lang-zh@lang-zh">Repeated condition</p>
  <p id="different" class="opacity:20@lang-zh@lang-en">Contradiction</p>
  <p id="opposite" class="opacity:20@lang-zh@!lang-zh">Positive and negative contradiction</p>
  <p id="regional-duplicate" class="opacity:20@lang-zh-CN@lang-ZH-cn">Repeated regional condition</p>
  <p id="regional-different" class="opacity:20@lang-zh-cn@lang-zh">Region and base contradiction</p>
  <p id="regional-opposite" class="opacity:20@lang-zh-CN@!lang-ZH-cn">Regional positive and negative contradiction</p>
  <p id="cascade" class="opacity:20@lang-zh opacity:80">Specificity</p>
  <p id="important" class="opacity:20!@lang-zh opacity:80!">Important specificity</p>
  <div class="opacity:20@lang-zh@>span"><span id="target" lang="en">Child target</span></div>
  <div class="opacity:20@+span@lang-zh"></div><span id="sibling" lang="en">Sibling target</span>
  <p id="pseudo" class="opacity:20@lang-zh@::before">Pseudo element</p>
  <p id="shortcut" class="language-card@lang-zh">Shortcut</p>
  <p id="grouped" class="{opacity:20;outline-width:3px}@lang-zh">Grouped declaration</p>
  <p id="apply" class="applied">Applied declaration</p>
  <p id="module" class="MODULE_CLASS">CSS Module</p>
  <div data-css-group="card" data-active><p id="group-a" class="opacity:20@lang-zh@group-data-active/card">Group</p><p id="group-b" class="opacity:20@group-data-active/card@lang-zh">Reordered group</p></div>
  <input id="peer-input" type="checkbox" checked data-css-peer="choice"><p id="peer-a" class="opacity:20@lang-zh@peer-checked/choice">Peer</p><p id="peer-b" class="opacity:20@peer-checked/choice@lang-zh">Reordered peer</p>
  <section id="region" lang="en" data-css-primary="forest" data-css-appearance="dark">
    <p id="mode-a" class="opacity:20@lang-zh@dark">Language then mode</p>
    <p id="mode-b" class="opacity:20@dark@lang-zh">Mode then language</p>
    <p id="mode-no" class="opacity:20@light@lang-zh">Wrong mode</p>
    <p id="mode-plain" class="opacity:20@lang-zh">Region creates no language boundary</p>
    <p id="mode-pseudo" class="opacity:20@dark@lang-ZH@::before">Mode pseudo</p>
    <p id="theme-value" class="text-color:$color-primary@lang-zh">Theme variable</p>
  </section>
  <p id="breakpoint-a" class="opacity:20@lang-zh@md">Language then breakpoint</p>
  <p id="breakpoint-b" class="opacity:20@md@lang-zh">Breakpoint then language</p>
  <p id="hover" class="opacity:20@lang-ZH@hover outline-width:3px@hover@lang-zh">Hover me</p>
  <div id="hover-group" data-css-group="hover"><p id="group-hover" class="opacity:20@lang-zH@group-hover/hover outline-width:3px@group-hover/hover@lang-zh">Hover group</p></div>
  <pre id="results">Checking…</pre>
</main>`;

function checkBrowser(variables: boolean, languages: readonly (readonly [string, string])[], copyLanguages: readonly string[]) {
  const root = document.documentElement;
  const element = (id: string) => document.getElementById(id)!;
  const style = (id: string, pseudo?: string) => getComputedStyle(element(id), pseudo);
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: actual === expected, actual, expected });
  const opacity = (id: string, active: boolean, label: string) => check(`${label}: ${id}`, style(id).opacity, active ? "0.2" : "1");
  for (const language of new Set([...languages.map(([, language]) => language), "ZH", "EN", "QAA", "zh-CN", "zh-Hans", "ZH-HANS-CN", "ES-419", "I-KLINGON", "ja", "cmn", "zh-hk", "zh-Hant", "", " zh ", "zh_CN", null])) {
    if (language === null) root.removeAttribute("lang");
    else root.setAttribute("lang", language);
    const tag = language?.toLowerCase();
    const zh = tag === "zh";
    const label = `root lang=${JSON.stringify(language)}`;
    for (const [id, language] of languages) opacity(id, tag === language.toLowerCase(), label);
    opacity("uppercase-prefix", false, label);
    opacity("local", zh, label);
    opacity("local-regional", tag === "zh-cn", label);
    opacity("not-zh", !zh, label);
    opacity("not-regional", tag !== "zh-cn", label);
    for (const language of copyLanguages) check(`${label}: ${language} copy visibility`, style(`copy-${language}`).display, tag === language.toLowerCase() ? "flex" : "none");
    opacity("duplicate", zh, label);
    opacity("different", false, label);
    opacity("opposite", false, label);
    opacity("regional-duplicate", tag === "zh-cn", label);
    opacity("regional-different", false, label);
    opacity("regional-opposite", false, label);
    check(`${label}: root itself`, getComputedStyle(root).opacity, zh ? "0.2" : tag === "zh-cn" ? "0.4" : "1");
  }
  root.lang = "zh";
  for (const id of ["target", "sibling", "shortcut", "grouped", "apply", "module", "group-a", "group-b", "peer-a", "peer-b", "mode-a", "mode-b", "mode-plain"]) opacity(id, true, "combination");
  opacity("mode-no", false, "wrong mode");
  for (const id of ["cascade", "important"]) check(`${id}: conditioned wins independent of token input order`, style(id).opacity, "0.2");
  check("grouped second declaration", style("grouped").outlineWidth, "3px");
  for (const id of ["pseudo", "mode-pseudo"]) check(`${id}: pseudo`, style(id, "::before").opacity, "0.2");
  for (const id of ["breakpoint-a", "breakpoint-b"]) opacity(id, matchMedia("(width >= 1px)").matches, "breakpoint");
  if (variables) check("theme variable inside language condition", style("theme-value").color, "rgb(1, 2, 3)");
  const inserted = document.createElement("p");
  inserted.id = "inserted";
  inserted.className = "opacity:20@lang-zh";
  inserted.lang = "en";
  element("region").append(inserted);
  opacity("inserted", true, "dynamic insertion");
  element("region").setAttribute("lang", "fr");
  opacity("inserted", true, "local language mutation");
  root.lang = "en";
  for (const id of ["inserted", "group-a", "group-b", "peer-a", "peer-b", "mode-a", "mode-b", "mode-plain", "target", "sibling", "shortcut", "apply", "module"]) opacity(id, false, "root switch");
  check("root switch leaves role marker unchanged", element("region").getAttribute("data-css-primary"), "forest");
  check("root switch leaves mode marker unchanged", element("region").getAttribute("data-css-appearance"), "dark");
  root.lang = "zh";
  root.setAttribute("data-css-appearance", "light");
  opacity("mode-a", false, "mode switch");
  opacity("mode-b", false, "mode switch");
  opacity("mode-no", true, "mode switch");
  opacity("mode-plain", true, "mode switch keeps language");
  element("region").setAttribute("data-css-primary", "missing");
  opacity("mode-plain", true, "theme switch keeps language");
  (element("peer-input") as HTMLInputElement).checked = false;
  opacity("peer-a", false, "peer no longer checked");
  opacity("peer-b", false, "peer no longer checked");
  root.removeAttribute("lang");
  opacity("inserted", false, "root language removed");
  opacity("not-zh", true, "negation after removal");
  root.lang = "zh";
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
      config.theme = { breakpoint: { md: "1px" }, semanticColors: { primary: "black" }, modes: { dark: { semanticColors: { primary: "rgb(1 2 3)" } } } };
    },
  });
  const applied = new MagicString(".applied { @apply opacity:20@lang-ZH; }");
  await transformDirectives(applied, generator, {}, "language.css");
  const module = new MagicString(".local { @apply opacity:20@lang-zH; }");
  await transformDirectives(module, generator, {}, "language.module.css");
  const compiledModule = transform({ filename: "language.module.css", code: Buffer.from(module.toString()), cssModules: true, minify: optimized });
  const moduleName = compiledModule.exports!.local.name;
  const body = expandGroups(markup.replace("MODULE_CLASS", moduleName));
  let css = (await generator.generate(`${rootClass} ${body}`, { minify, preflights: generationPreflights })).css + applied + compiledModule.code.toString();
  if (optimized) css = transform({ filename: "language.css", code: Buffer.from(css), minify: true }).code.toString();
  pages.set(
    path,
    `<!doctype html><html lang="zh" data-css-appearance="dark" class="${rootClass}"><meta charset="utf-8"><title>TeaCSS root language assertions</title><style>${css}main{padding:24px}#pseudo::before,#mode-pseudo::before{content:"probe"}:where(#grouped,#hover,#group-hover){outline-style:solid;outline-width:0}#results{white-space:pre-wrap}</style>${body}<script>window.languageResult=(${checkBrowser.toString()})(${!!preflight && generationPreflights},${JSON.stringify(languages)},${JSON.stringify(copyLanguages)});</script></html>`,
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
