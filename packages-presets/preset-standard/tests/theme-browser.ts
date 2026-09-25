// Run with Bun; each URL reports computed-style assertions in #results.
import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { presetStandard, type Theme } from "../src";
import { literalNamePages } from "./theme-browser-names";

const probe = "text-color:$color-primary outline-color:$color-only|red opacity:20@dark opacity:80@light";
const markup = `<main>
  <p id="root" class="${probe}">HTML context</p>
  <section id="outer" data-theme="forest" data-mode="light" class="${probe}">
    <p id="plain" class="${probe}">Ordinary descendant</p>
    <p id="point" class="app ${probe}">Declaration point</p>
    <article id="theme" data-theme="desert" class="${probe}"><p id="theme-child" class="${probe}">Theme region</p></article>
    <article id="mode" data-mode="light" class="app ${probe}">Mode region</article>
    <article id="both" data-theme="desert" data-mode="light" class="${probe}"><p id="both-child" class="${probe}">Both</p></article>
    <p id="neutral-theme" data-theme="" class="${probe}">Neutral theme</p>
    <p id="neutral-mode" data-mode="" class="${probe}">Neutral mode</p>
    <p id="unknown-theme" data-theme="missing" class="${probe}">Unknown theme</p>
    <p id="unknown-mode" data-mode="missing" class="${probe}">Unknown mode</p>
    <p id="alias" class="night ${probe}">Alias</p>
    <p id="ambiguous" class="night day ${probe}">Ambiguous alias</p>
    <div class="bg-color:[rgb(7_8_9)]@dark@>span"><span id="target" data-mode="dark">Target root</span></div>
    <div class="bg-color:[rgb(9_8_7)]@dark@+span"></div><span id="sibling" data-mode="dark">Sibling root</span>
    <p id="pseudo" data-mode="dark" class="opacity:20@dark@::before">Pseudo host</p>
    <p id="repeat" data-mode="dark" class="opacity:20@dark@dark">Repeated mode</p>
    <p id="contradictory" data-mode="dark" class="opacity:10@dark@light">Contradictory modes</p>
  </section>
  <div data-group="card panel" data-active><p id="group" class="opacity:20@group-data-active opacity:40@group-data-active/card">Group</p></div>
  <input type="checkbox" checked data-peer="field choice"><p id="peer" class="opacity:20@peer-checked">Anonymous peer</p><p id="named-peer" class="opacity:40@peer-checked/field">Named peer</p>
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
  for (const id of ["theme", "theme-child", "neutral-theme", "unknown-theme"]) pair(id, "rgb(255, 255, 255)", "0.2");
  for (const id of ["mode"]) pair(id, "rgb(0, 0, 255)", "0.8");
  for (const id of ["both", "both-child"]) pair(id, "rgb(0, 0, 0)", "0.8");
  for (const id of ["neutral-mode", "unknown-mode"]) pair(id, "rgb(0, 0, 255)", "1");
  if (variables) {
    check("missing outer-only variable uses consumer fallback", style("theme").outlineColor, "rgb(255, 0, 0)");
    check("declaration point keeps outer-only variable", style("point").outlineColor, "rgb(255, 165, 0)");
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
  if (aliases) {
    pair("alias", "rgb(0, 255, 255)", "0.2");
    pair("ambiguous", "rgb(0, 0, 255)", "1");
    element("alias").setAttribute("data-mode", "light");
    pair("alias", "rgb(0, 0, 255)", "0.8");
    element("alias").removeAttribute("data-mode");
    pair("alias", "rgb(0, 255, 255)", "0.2");
    element("alias").classList.remove("night");
    pair("alias", "rgb(0, 128, 0)", "0.8");
  }
  document.documentElement.setAttribute("data-mode", "light");
  pair("theme-child", "rgb(0, 0, 0)", "0.8");
  document.documentElement.setAttribute("data-theme", "forest");
  pair("mode", "rgb(0, 128, 0)", "0.8");
  document.documentElement.setAttribute("data-theme", "ocean");
  document.documentElement.setAttribute("data-mode", "dark");
  element("both").removeAttribute("data-mode");
  pair("both-child", "rgb(255, 255, 255)", "0.2");
  element("both").removeAttribute("data-theme");
  pair("both-child", "rgb(0, 128, 0)", "0.8");
  element("outer").setAttribute("data-mode", "dark");
  pair("point", "rgb(255, 192, 203)", "0.2");
  pair("theme-child", "rgb(255, 255, 255)", "0.2");

  // Value changes must refresh both ordinary descendants and declaration points.
  element("outer").setAttribute("data-theme", "ocean");
  pair("point", "rgb(0, 255, 255)", "0.2");
  pair("plain", "rgb(0, 255, 255)", "0.2");
  pair("theme-child", "rgb(255, 255, 255)", "0.2");
  element("outer").setAttribute("data-theme", "forest");
  element("theme").setAttribute("data-theme", "forest");
  pair("theme-child", "rgb(255, 192, 203)", "0.2");
  element("theme").setAttribute("data-theme", "missing");
  pair("theme-child", "rgb(255, 255, 255)", "0.2");
  element("theme").setAttribute("data-theme", "desert");

  if (aliases) {
    element("outer").removeAttribute("data-mode");
    pair("point", "rgb(255, 192, 203)", "0.2");
    element("outer").classList.add("day");
    pair("point", "rgb(0, 128, 0)", "0.8");
    element("outer").classList.add("night");
    pair("point", "rgb(0, 128, 0)", "1");
    element("outer").classList.remove("day");
    pair("point", "rgb(255, 192, 203)", "0.2");
    element("outer").classList.remove("night");
    pair("point", "rgb(255, 192, 203)", "0.2");
    element("outer").setAttribute("data-mode", "dark");

    document.documentElement.removeAttribute("data-mode");
    document.documentElement.classList.add("day");
    pair("theme-child", "rgb(0, 0, 0)", "0.8");
    document.documentElement.classList.add("night");
    pair("theme-child", "rgb(0, 0, 0)", "1");
    document.documentElement.classList.remove("day");
    pair("theme-child", "rgb(255, 255, 255)", "0.2");
    document.documentElement.classList.remove("night");
    document.documentElement.setAttribute("data-mode", "dark");
  }

  element("theme").append(element("point"));
  pair("point", "rgb(255, 255, 255)", "0.2");
  element("outer").append(element("point"));
  pair("point", "rgb(255, 192, 203)", "0.2");
  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  element("results").textContent = JSON.stringify(report, null, 2);
  return report;
}

const theme: Theme = {
  semanticColors: { primary: "black" },
  radius: { md: "1px" },
  modes: { dark: { semanticColors: { primary: "white" } } },
  themes: {
    ocean: { semanticColors: { primary: "blue" }, radius: { md: "4px" }, modes: { dark: { semanticColors: { primary: "cyan" } } } },
    forest: { semanticColors: { primary: "green", only: "orange" }, radius: { md: "8px" }, modes: { dark: { semanticColors: { primary: "pink" } } } },
    desert: { radius: { md: "9px" } },
  },
  preflightRoot: [":root", ".app"],
};
const pages = await literalNamePages();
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
    `<!doctype html><html data-theme="ocean" data-mode="dark"><meta charset="utf-8"><title>TeaCSS region assertions</title><style>${css}main{padding:24px}#pseudo::before{content:"probe"}#results{white-space:pre-wrap}</style>${markup}<script>window.regionResult=(${checkBrowser.toString()})(${aliases},${variables});</script></html>`,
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
