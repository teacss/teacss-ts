// Run with Bun; each URL reports computed-style assertions in #results.
import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { presetStandard, type Theme } from "../src";
import { COLOR_STEPS } from "../src/role-palettes";
import { contrastPage } from "./theme-browser-contrast";
import { defaultScalePages } from "./theme-browser-defaults";
import { literalNamePages } from "./theme-browser-names";
import { focusedDefaultPages, rolePalettePages } from "./theme-browser-roles";

const probe = "text-color:$color-primary outline-color:$color-only|red opacity:20@dark opacity:80@light";
const markup = `<main>
  <p id="root" class="${probe}">HTML context</p>
  <section id="outer" data-css-primary="forest" data-css-mode="light" class="${probe}">
    <p id="plain" class="${probe}">Ordinary descendant</p>
    <p id="point" class="app ${probe}">Declaration point</p>
    <article id="legacy-context" data-theme="desert" data-mode="single" class="${probe}"><p id="legacy-child" class="${probe}">Third-party context</p></article>
    <article id="coexisting-context" data-theme="forest" data-mode="dark" data-css-primary="desert" data-css-mode="light" class="${probe}">Independent namespaces</article>
    <article id="theme" data-css-primary="desert" class="${probe}"><p id="theme-child" class="${probe}">Theme region</p></article>
    <article id="mode" data-css-mode="light" class="app ${probe}">Mode region</article>
    <article id="both" data-css-primary="desert" data-css-mode="light" class="${probe}"><p id="both-child" class="${probe}">Both</p></article>
    <p id="neutral-theme" data-css-primary="" class="${probe}">Neutral theme</p>
    <p id="neutral-mode" data-css-mode="" class="${probe}">Neutral mode</p>
    <p id="unknown-theme" data-css-primary="missing" class="${probe}">Unknown theme</p>
    <p id="unknown-mode" data-css-mode="missing" class="${probe}">Unknown mode</p>
    <p id="alias" class="night ${probe}">Alias</p>
    <p id="ambiguous" class="night day ${probe}">Ambiguous alias</p>
    <div class="bg-color:[rgb(7_8_9)]@dark@>span"><span id="target" data-css-mode="dark">Target root</span></div>
    <div class="bg-color:[rgb(9_8_7)]@dark@+span"></div><span id="sibling" data-css-mode="dark">Sibling root</span>
    <p id="pseudo" data-css-mode="dark" class="opacity:20@dark@::before">Pseudo host</p>
    <p id="repeat" data-css-mode="dark" class="opacity:20@dark@dark">Repeated mode</p>
    <p id="contradictory" data-css-mode="dark" class="opacity:10@dark@light">Contradictory modes</p>
  </section>
  <div data-css-group="card panel" data-active><p id="group" class="opacity:20@group-data-active opacity:40@group-data-active/card">Group</p></div>
  <input type="checkbox" checked data-css-peer="field choice"><p id="peer" class="opacity:20@peer-checked">Anonymous peer</p><p id="named-peer" class="opacity:40@peer-checked/field">Named peer</p>
  <div id="legacy-group-marker" data-group="card panel" data-active><p id="legacy-group" class="opacity:20@group-data-active opacity:40@group-data-active/card">Third-party group</p></div>
  <div><input id="legacy-peer-marker" type="checkbox" checked data-peer="field choice"><p id="legacy-peer" class="opacity:20@peer-checked opacity:40@peer-checked/field">Third-party peer</p></div>
  <pre id="results">Checking…</pre>
</main>`;

function checkBrowser(aliases: boolean, variables: boolean) {
  const element = (id: string) => document.getElementById(id)!;
  const style = (id: string, pseudo?: string) => getComputedStyle(element(id), pseudo);
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: actual === expected, actual, expected });
  const pair = (id: string, color: string, opacity: string) => {
    if (variables) check(`${id}: theme`, style(id).color, color);
    check(`${id}: mode`, style(id).opacity, opacity);
  };
  pair("root", "rgb(0, 255, 255)", "0.2");
  for (const id of ["outer", "plain", "point"]) pair(id, "rgb(0, 128, 0)", "0.8");
  for (const id of ["legacy-context", "legacy-child"]) pair(id, "rgb(0, 128, 0)", "0.8");
  pair("coexisting-context", "rgb(0, 0, 0)", "0.8");
  element("coexisting-context").removeAttribute("data-css-primary");
  element("coexisting-context").removeAttribute("data-css-mode");
  pair("coexisting-context", "rgb(0, 128, 0)", "0.8");
  for (const value of ["dark", "", "light"]) {
    element("legacy-context").setAttribute("data-mode", value);
    element("legacy-context").setAttribute("data-theme", value === "dark" ? "ocean" : "");
    pair("legacy-child", "rgb(0, 128, 0)", "0.8");
  }
  for (const id of ["theme", "theme-child", "neutral-theme", "unknown-theme"]) pair(id, "rgb(255, 255, 255)", "0.2");
  for (const id of ["mode"]) pair(id, "rgb(0, 0, 255)", "0.8");
  for (const id of ["both", "both-child"]) pair(id, "rgb(0, 0, 0)", "0.8");
  for (const id of ["neutral-mode", "unknown-mode"]) pair(id, "rgb(0, 0, 255)", "1");
  if (variables) {
    check("semantic alias rebinds at a new role region", style("theme").outlineColor, "rgb(255, 255, 255)");
    check("declaration point rebinds its semantic alias", style("point").outlineColor, "rgb(0, 128, 0)");
    check("mode-only region resets non-color scale", style("mode").getPropertyValue("--radius-md").trim(), "4px");
  }
  check("child target can be its own region", style("target").backgroundColor, "rgb(7, 8, 9)");
  check("sibling target can be its own region", style("sibling").backgroundColor, "rgb(9, 8, 7)");
  check("pseudo uses host region", style("pseudo", "::before").opacity, "0.2");
  check("repeated mode is idempotent", style("repeat").opacity, "0.2");
  check("contradictory modes never match", style("contradictory").opacity, "1");
  check("named group matches anonymous condition", style("group").opacity, "0.4");
  check("named peer matches anonymous condition", style("peer").opacity, "0.2");
  check("named peer condition", style("named-peer").opacity, "0.4");
  for (const name of ["group", "peer"]) {
    const id = `legacy-${name}`;
    const marker = element(`${id}-marker`);
    check(`${name}: old attribute does not activate`, style(id).opacity, "1");
    marker.setAttribute(`data-css-${name}`, name === "group" ? "card" : "field");
    check(`${name}: new attribute activates alongside old`, style(id).opacity, "0.4");
    marker.removeAttribute(`data-css-${name}`);
    check(`${name}: removing new attribute ignores old`, style(id).opacity, "1");
  }
  if (aliases) {
    pair("alias", "rgb(0, 255, 255)", "0.2");
    pair("ambiguous", "rgb(0, 0, 255)", "1");
    element("alias").setAttribute("data-css-mode", "light");
    pair("alias", "rgb(0, 0, 255)", "0.8");
    element("alias").removeAttribute("data-css-mode");
    pair("alias", "rgb(0, 255, 255)", "0.2");
    element("alias").classList.remove("night");
    pair("alias", "rgb(0, 128, 0)", "0.8");
  }
  document.documentElement.setAttribute("data-css-mode", "light");
  pair("theme-child", "rgb(0, 0, 0)", "0.8");
  document.documentElement.setAttribute("data-css-primary", "forest");
  pair("mode", "rgb(0, 128, 0)", "0.8");
  document.documentElement.setAttribute("data-css-primary", "ocean");
  document.documentElement.setAttribute("data-css-mode", "dark");
  element("both").removeAttribute("data-css-mode");
  pair("both-child", "rgb(255, 255, 255)", "0.2");
  element("both").removeAttribute("data-css-primary");
  pair("both-child", "rgb(0, 128, 0)", "0.8");
  element("outer").setAttribute("data-css-mode", "dark");
  pair("point", "rgb(255, 192, 203)", "0.2");
  pair("theme-child", "rgb(255, 255, 255)", "0.2");

  // Value changes must refresh both ordinary descendants and declaration points.
  element("outer").setAttribute("data-css-primary", "ocean");
  pair("point", "rgb(0, 255, 255)", "0.2");
  pair("plain", "rgb(0, 255, 255)", "0.2");
  pair("theme-child", "rgb(255, 255, 255)", "0.2");
  element("outer").setAttribute("data-css-primary", "forest");
  element("theme").setAttribute("data-css-primary", "forest");
  pair("theme-child", "rgb(255, 192, 203)", "0.2");
  element("theme").setAttribute("data-css-primary", "missing");
  pair("theme-child", "rgb(255, 255, 255)", "0.2");
  element("theme").setAttribute("data-css-primary", "desert");

  if (aliases) {
    element("outer").removeAttribute("data-css-mode");
    pair("point", "rgb(255, 192, 203)", "0.2");
    element("outer").classList.add("day");
    pair("point", "rgb(0, 128, 0)", "0.8");
    element("outer").classList.add("night");
    pair("point", "rgb(0, 128, 0)", "1");
    element("outer").classList.remove("day");
    pair("point", "rgb(255, 192, 203)", "0.2");
    element("outer").classList.remove("night");
    pair("point", "rgb(255, 192, 203)", "0.2");
    element("outer").setAttribute("data-css-mode", "dark");

    document.documentElement.removeAttribute("data-css-mode");
    document.documentElement.classList.add("day");
    pair("theme-child", "rgb(0, 0, 0)", "0.8");
    document.documentElement.classList.add("night");
    pair("theme-child", "rgb(0, 0, 0)", "1");
    document.documentElement.classList.remove("day");
    pair("theme-child", "rgb(255, 255, 255)", "0.2");
    document.documentElement.classList.remove("night");
    document.documentElement.setAttribute("data-css-mode", "dark");
  }

  element("theme").append(element("point"));
  pair("point", "rgb(255, 255, 255)", "0.2");
  element("outer").append(element("point"));
  pair("point", "rgb(255, 192, 203)", "0.2");
  const root = document.documentElement;
  root.setAttribute("data-theme", "forest");
  root.setAttribute("data-mode", "light");
  pair("root", "rgb(0, 255, 255)", "0.2");
  root.removeAttribute("data-css-primary");
  root.removeAttribute("data-css-mode");
  pair("root", "rgb(0, 0, 0)", "1");
  root.setAttribute("data-mode", "dark");
  pair("root", "rgb(0, 0, 0)", "1");
  root.setAttribute("data-css-primary", "ocean");
  root.setAttribute("data-css-mode", "dark");
  root.removeAttribute("data-theme");
  root.removeAttribute("data-mode");
  pair("root", "rgb(0, 255, 255)", "0.2");
  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  element("results").textContent = JSON.stringify(report, null, 2);
  return report;
}

const palette = (value: string) => Object.fromEntries(COLOR_STEPS.map((step) => [step, value]));
const theme: Theme = {
  colors: { primary: palette("black"), ocean: palette("blue"), forest: palette("green"), desert: palette("black") },
  rolePalettes: { primary: ["ocean", "forest", "desert"] },
  semanticColors: { primary: "var(--color-primary-900)", only: "var(--color-primary-150)" },
  radius: { md: "4px" },
  modes: { dark: { colors: { primary: palette("white"), ocean: palette("cyan"), forest: palette("pink"), desert: palette("white") } } },
  preflightRoot: [":root", ".app"],
};
const pages = await literalNamePages();
pages.set("/contrast", await contrastPage());
for (const [path, html] of [...(await defaultScalePages()), ...(await rolePalettePages()), ...(await focusedDefaultPages())]) pages.set(path, html);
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
    presets: [presetStandard({ preflight, modeSelectors: aliases ? { dark: ".night", light: ".day" } : undefined })],
    configResolved(config) {
      config.theme = theme;
    },
  });
  let css = (await generator.generate(`${markup} rd:md`, { minify, preflights: path !== "/generation-no-preflight" })).css;
  if (path.startsWith("/optimized")) css = transform({ filename: "theme-regions.css", code: Buffer.from(css), minify: true }).code.toString();
  const variables = !!preflight && path !== "/generation-no-preflight";
  pages.set(
    path,
    `<!doctype html><html data-css-primary="ocean" data-css-mode="dark"><meta charset="utf-8"><title>TeaCSS region assertions</title><style>${css}main{padding:24px}#pseudo::before{content:"probe"}#results{white-space:pre-wrap}</style>${markup}<script>window.regionResult=(${checkBrowser.toString()})(${aliases},${variables});</script></html>`,
  );
}
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    return new Response(pages.get(new URL(request.url).pathname) ?? "Not found", { headers: { "content-type": "text/html" } });
  },
});
console.log(`Theme region assertions: ${server.url} (routes: ${[...pages.keys()].join(", ")})`);
