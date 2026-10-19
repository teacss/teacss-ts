// Run with Bun; each URL reports computed-style assertions in #results.
import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { resolveEntryConfig } from "../../../packages-engine/config/src/resolveEntryConfig";
import { presetStandard, type Theme } from "../src";
import { SCALE_STEPS } from "../src/themes/roles";
import { contrastPage, denseContrastPage } from "./theme-browser-contrast";
import { defaultScalePages } from "./theme-browser-defaults";
import { literalNamePages } from "./theme-browser-names";
import { focusedDefaultPages, rolePalettePages } from "./theme-browser-roles";
import { surfaceConditionPages } from "./theme-browser-surface-conditions";
import { dataSurfacePage } from "./theme-browser-surfaces";

const probe = "text-color:$color-primary outline-color:$color-only|red opacity:20@dark opacity:80@light";
const markup = `<main>
  <p id="root" class="${probe}">HTML context</p>
  <section id="outer" data-css-primary="green" data-css-appearance="light" class="${probe}" style="--radius-md:9px">
    <p id="plain" class="${probe}">Ordinary descendant</p>
    <p id="point" class="app ${probe}">Explicit declaration point</p>
    <article id="legacy-context" data-theme="red" data-mode="single" class="${probe}"><p id="legacy-child" class="${probe}">Third-party context</p></article>
    <article id="theme" data-css-primary="red" class="${probe}"><p id="theme-child" class="${probe}">Ignored descendant role</p></article>
    <article id="mode" data-css-appearance="light" class="${probe}">Ignored descendant appearance</article>
    <article id="both" data-css-primary="red" data-css-appearance="light" class="${probe}"><p id="both-child" class="${probe}">Both ignored</p></article>
    <p id="neutral-theme" data-css-primary="" class="${probe}">Empty descendant role</p>
    <p id="neutral-mode" data-css-appearance="" class="${probe}">Empty descendant appearance</p>
    <p id="unknown-theme" data-css-primary="missing" class="${probe}">Unknown descendant role</p>
    <p id="unknown-mode" data-css-appearance="missing" class="${probe}">Unknown descendant appearance</p>
    <p id="alias" class="night ${probe}">Ignored descendant alias</p>
    <p id="ambiguous" class="night day ${probe}">Ignored descendant aliases</p>
    <div class="bg-color:[rgb(7_8_9)]@dark@>span"><span id="target" data-css-appearance="light">Child target</span></div>
    <div class="bg-color:[rgb(9_8_7)]@dark@+span"></div><span id="sibling" data-css-appearance="light">Sibling target</span>
    <p id="pseudo" data-css-appearance="light" class="opacity:20@dark@::before">Pseudo host</p>
    <p id="repeat" class="opacity:20@dark@dark">Repeated mode</p>
    <p id="contradictory" class="opacity:10@dark@light">Contradictory modes</p>
  </section>
  <div data-css-group="card panel" data-active><p id="group" class="opacity:20@group-data-active opacity:40@group-data-active/card">Group</p></div>
  <input type="checkbox" checked data-css-peer="field choice"><p id="peer" class="opacity:20@peer-checked">Anonymous peer</p><p id="named-peer" class="opacity:40@peer-checked/field">Named peer</p>
  <div id="legacy-group-marker" data-group="card panel" data-active><p id="legacy-group" class="opacity:20@group-data-active opacity:40@group-data-active/card">Third-party group</p></div>
  <div><input id="legacy-peer-marker" type="checkbox" checked data-peer="field choice"><p id="legacy-peer" class="opacity:20@peer-checked opacity:40@peer-checked/field">Third-party peer</p></div>
  <pre id="results">Checking…</pre>
</main>`;

function checkBrowser(aliases: boolean, variables: boolean) {
  const root = document.documentElement;
  const element = (id: string) => document.getElementById(id)!;
  const style = (id: string, pseudo?: string) => getComputedStyle(element(id), pseudo);
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: actual === expected, actual, expected });
  const pair = (id: string, color: string, opacity: string) => {
    if (variables) check(`${id}: global color`, style(id).color, color);
    check(`${id}: global appearance`, style(id).opacity, opacity);
  };
  for (const id of ["root", "outer", "plain", "point", "legacy-context", "legacy-child", "theme", "theme-child", "mode", "both", "both-child", "neutral-theme", "neutral-mode", "unknown-theme", "unknown-mode", "alias", "ambiguous"]) pair(id, "rgb(0, 255, 255)", "0.2");
  if (variables) {
    check("semantic alias follows global role", style("theme").outlineColor, "rgb(0, 255, 255)");
    check("explicit declaration point uses html role", style("point").outlineColor, "rgb(0, 255, 255)");
    check("ignored descendant marker preserves inherited non-color value", style("mode").getPropertyValue("--radius-md").trim(), "9px");
    check("explicit declaration point repeats configured scale", style("point").getPropertyValue("--radius-md").trim(), "4px");
  }
  check("child target uses html mode", style("target").backgroundColor, "rgb(7, 8, 9)");
  check("sibling target uses html mode", style("sibling").backgroundColor, "rgb(9, 8, 7)");
  check("pseudo uses html mode", style("pseudo", "::before").opacity, "0.2");
  check("repeated mode is idempotent", style("repeat").opacity, "0.2");
  check("contradictory modes never match", style("contradictory").opacity, "1");
  check("named group matches anonymous condition", style("group").opacity, "0.4");
  check("named peer matches anonymous condition", style("peer").opacity, "0.2");
  check("named peer condition", style("named-peer").opacity, "0.4");
  for (const name of ["group", "peer"]) {
    const id = `legacy-${name}`;
    const marker = element(`${id}-marker`);
    check(`${name}: third-party attribute does not activate`, style(id).opacity, "1");
    marker.setAttribute(`data-css-${name}`, name === "group" ? "card" : "field");
    check(`${name}: TeaCSS attribute activates alongside third-party`, style(id).opacity, "0.4");
    marker.removeAttribute(`data-css-${name}`);
    check(`${name}: removing TeaCSS attribute restores`, style(id).opacity, "1");
  }
  for (const value of ["dark", "", "light", "missing"]) {
    element("outer").setAttribute("data-css-appearance", value);
    element("outer").setAttribute("data-css-primary", value === "dark" ? "red" : "");
    element("outer").classList.toggle("night");
    pair("plain", "rgb(0, 255, 255)", "0.2");
    pair("point", "rgb(0, 255, 255)", "0.2");
  }
  element("theme").append(element("point"));
  pair("point", "rgb(0, 255, 255)", "0.2");
  element("outer").append(element("point"));
  pair("point", "rgb(0, 255, 255)", "0.2");
  root.setAttribute("data-css-appearance", "light");
  pair("theme-child", "rgb(0, 0, 255)", "0.8");
  check("child condition stops with root light", style("target").backgroundColor, "rgba(0, 0, 0, 0)");
  check("pseudo condition stops with root light", style("pseudo", "::before").opacity, "1");
  root.setAttribute("data-css-primary", "green");
  pair("mode", "rgb(0, 128, 0)", "0.8");
  root.setAttribute("data-css-appearance", "dark");
  pair("point", "rgb(255, 192, 203)", "0.2");
  root.setAttribute("data-css-primary", "blue");
  root.removeAttribute("data-css-appearance");
  for (const retired of ["dark", "light", "", "unknown"]) {
    root.setAttribute("data-css-scheme", retired);
    check(`retired scheme ${JSON.stringify(retired)} does not activate conditions`, style("root").opacity, "1");
    if (variables) check(`retired scheme ${JSON.stringify(retired)} does not select a palette`, style("root").color, "rgb(0, 0, 255)");
  }
  root.setAttribute("data-css-mode", "dark");
  pair("root", "rgb(0, 0, 255)", "1");
  if (aliases) {
    root.classList.add("night");
    for (const retired of ["dark", "light", "", "unknown"]) {
      root.setAttribute("data-css-scheme", retired);
      check(`retired scheme ${JSON.stringify(retired)} does not suppress a dark alias`, style("root").opacity, "0.2");
      if (variables) check(`retired scheme ${JSON.stringify(retired)} does not suppress an aliased palette`, style("root").color, "rgb(0, 255, 255)");
    }
    root.classList.remove("night");
    root.classList.add("day");
    pair("theme-child", "rgb(0, 0, 255)", "0.8");
    root.classList.add("night");
    pair("theme-child", "rgb(0, 0, 255)", "1");
    root.classList.remove("day");
    pair("theme-child", "rgb(0, 255, 255)", "0.2");
    for (const invalid of ["", "unknown"]) {
      root.setAttribute("data-css-appearance", invalid);
      pair("point", "rgb(0, 0, 255)", "1");
    }
    root.setAttribute("data-css-appearance", "light");
    pair("root", "rgb(0, 0, 255)", "0.8");
    root.removeAttribute("data-css-appearance");
    pair("root", "rgb(0, 255, 255)", "0.2");
    root.classList.remove("night");
  } else {
    root.classList.add("night");
    pair("root", "rgb(0, 0, 255)", "1");
    root.classList.remove("night");
  }
  root.setAttribute("data-theme", "green");
  root.setAttribute("data-mode", "dark");
  root.removeAttribute("data-css-primary");
  pair("root", "rgb(0, 0, 0)", "1");
  root.setAttribute("data-css-primary", "blue");
  root.setAttribute("data-css-appearance", "dark");
  pair("root", "rgb(0, 255, 255)", "0.2");
  root.removeAttribute("data-theme");
  root.removeAttribute("data-mode");
  root.removeAttribute("data-css-mode");
  root.removeAttribute("data-css-scheme");
  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  element("results").textContent = JSON.stringify(report, null, 2);
  return report;
}

const palette = (value: string) => Object.fromEntries(SCALE_STEPS.map((step) => [step, value]));
const theme: Theme = {
  colors: { primary: palette("black"), blue: palette("blue"), green: palette("green"), red: palette("black") },
  semanticColors: { primary: "var(--color-primary-900)", only: "var(--color-primary-150)" },
  radius: { md: "4px" },
  modes: { dark: { colors: { primary: palette("white"), blue: palette("cyan"), green: palette("pink"), red: palette("white") } } },
  preflightRoot: [":root", ".app"],
};
const entry = await resolveEntryConfig('@presets "standard"; @primary "blue,green,red";', import.meta.dir);
const pages = await literalNamePages();
pages.set("/contrast", await contrastPage());
pages.set("/contrast-dense", await denseContrastPage());
pages.set("/data-surfaces", await dataSurfacePage());
for (const [path, html] of [...(await defaultScalePages()), ...(await rolePalettePages()), ...(await focusedDefaultPages()), ...(await surfaceConditionPages())]) pages.set(path, html);
for (const [path, preflight, aliases, minify] of [
  ["/", true, true, false],
  ["/on-demand", "on-demand", true, false],
  ["/minified", true, true, true],
  ["/optimized", true, true, false],
  ["/default", true, false, false],
  ["/no-preflight", false, true, false],
  ["/optimized-no-preflight", false, true, false],
  ["/generation-no-preflight", true, true, true],
] as const) {
  const generator = await createGenerator({
    ...entry.config,
    presets: [presetStandard({ preflight, modeSelectors: aliases ? { dark: ".night", light: ".day" } : undefined }), ...(entry.config.presets ?? [])],
    configResolved(config) {
      config.theme = theme;
    },
  });
  let css = (await generator.generate(`${markup} rd:md`, { minify, preflights: path !== "/generation-no-preflight" })).css;
  if (path.startsWith("/optimized")) css = transform({ filename: "theme-global.css", code: Buffer.from(css), minify: true }).code.toString();
  const variables = !!preflight && path !== "/generation-no-preflight";
  pages.set(
    path,
    `<!doctype html><html data-css-primary="blue" data-css-appearance="dark"><meta charset="utf-8"><title>TeaCSS global color assertions</title><style>${css}main{padding:24px}#pseudo::before{content:"probe"}#results{white-space:pre-wrap}</style>${markup}<script>window.regionResult=(${checkBrowser.toString()})(${aliases},${variables});</script></html>`,
  );
}
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    return new Response(pages.get(new URL(request.url).pathname) ?? "Not found", { headers: { "content-type": "text/html" } });
  },
});
console.log(`Global theme assertions: ${server.url} (routes: ${[...pages.keys()].join(", ")})`);
console.log(JSON.stringify({ teacssBrowserFixture: "theme", url: server.url.href, routes: [...pages.keys()] }));
