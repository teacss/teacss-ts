import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import MagicString from "magic-string";
import { transformDirectives } from "../../../packages-integrations/directives/src/transform";
import { presetStandard } from "../src";

function checkSurfaceConditions(preflight: boolean) {
  const root = document.documentElement;
  const element = (id: string) => document.getElementById(id)!;
  const opacity = (id: string, pseudo?: string) => getComputedStyle(element(id), pseudo).opacity;
  const results: { name: string; actual: unknown; expected: unknown; passed: boolean }[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, actual, expected, passed: actual === expected });
  for (const appearance of ["dark", "light"]) {
    root.setAttribute("data-css-appearance", appearance);
    for (const surface of [null, "", "unknown", "hairline", "layered", "LAYERED", "hairline", "layered"]) {
      if (surface === null) root.removeAttribute("data-css-surface");
      else root.setAttribute("data-css-surface", surface);
      const label = `${appearance}/${JSON.stringify(surface)}`;
      const layered = surface === "layered";
      const expected = layered ? "0.2" : "0.8";
      check(`${label}: root itself`, getComputedStyle(root).opacity, expected);
      for (const id of ["plain", "descendant", "descendant-child", "child", "sibling", "apply"]) check(`${label}: ${id}`, opacity(id), expected);
      check(`${label}: pseudo-element`, opacity("pseudo", "::before"), expected);
      const combined = layered && appearance === "dark" ? "0.2" : "1";
      for (const id of ["combined", "nested", "apply-nested"]) check(`${label}: ${id} independent axes`, opacity(id), combined);
      check(`${label}: repeated surface`, opacity("repeat"), layered ? "0.2" : "1");
      for (const id of ["conflict", "nested-conflict", "appearance-conflict"]) check(`${label}: ${id} never matches`, opacity(id), "1");
      check(`${label}: suffix adds a class of specificity`, opacity("weak"), layered ? "0.2" : "0.6");
      check(`${label}: suffix adds no more than one class`, opacity("tie"), "0.6");
      check(`${label}: repeated suffix adds no specificity`, opacity("repeated-tie"), "0.6");
      check(`${label}: wrapper keeps suffix outside :where`, opacity("wrapper"), layered ? "0.2" : "0.6");
      for (const descendant of [null, "", "unknown", "hairline", "layered"]) {
        if (descendant === null) element("descendant").removeAttribute("data-css-surface");
        else element("descendant").setAttribute("data-css-surface", descendant);
        check(`${label}: descendant ${JSON.stringify(descendant)} ignored`, opacity("descendant-child"), expected);
      }
    }
  }
  if (preflight) {
    for (const factor of [1, 0.5, 2]) {
      root.style.setProperty("--T-radius-factor", String(factor));
      for (const [index, pixels] of [3, 4, 6, 8, 12, 16, 24, 32, 48].entries()) {
        check(`radius ${index + 1}x factor ${factor}`, getComputedStyle(element(`radius-${index + 1}`)).borderTopLeftRadius, `${pixels * factor}px`);
      }
    }
  }
  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  element("results").textContent = JSON.stringify(report, null, 2);
  return report;
}

export async function surfaceConditionPages(): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  const probe = "opacity:20@surface-layered opacity:80@surface-hairline";
  const markup = `<main>
    <p id="plain" class="${probe}">Plain</p>
    <section id="descendant" data-css-surface="layered" class="${probe}"><p id="descendant-child" class="${probe}">Descendant</p></section>
    <div class="opacity:20@surface-layered@>span opacity:80@surface-hairline@>span"><span id="child">Child target</span></div>
    <div class="opacity:20@surface-layered@+span opacity:80@surface-hairline@+span"></div><span id="sibling">Sibling target</span>
    <p id="pseudo" class="opacity:20@surface-layered@::before opacity:80@surface-hairline@::before">Pseudo target</p>
    <p id="combined" class="opacity:20@dark@surface-layered">Combined</p>
    <p id="repeat" class="opacity:20@surface-layered@surface-layered">Repeated</p>
    <p id="conflict" class="opacity:20@surface-layered@surface-hairline">Conflict</p>
    <p id="nested" class="nested@dark@surface-layered">Nested</p>
    <p id="nested-conflict" class="nested@surface-hairline">Nested conflict</p>
    <p id="appearance-conflict" class="nested@light">Appearance conflict</p>
    <p id="weak" class="weak opacity:20@surface-layered">Specificity lower bound</p>
    <p id="tie" data-probe class="tie opacity:20@surface-layered">Specificity upper bound</p>
    <p id="repeated-tie" data-probe class="tie opacity:20@surface-layered@surface-layered">Repeated specificity</p>
    <p id="wrapper" class="wrapper opacity:20@surface-layered@[:where(&)]">Wrapper specificity</p>
    <p id="apply" class="apply">Apply</p><p id="apply-nested" class="apply-nested">Apply nested</p>
    ${Array.from({ length: 9 }, (_, index) => `<p id="radius-${index + 1}" class="rd:${index + 1}x">Radius</p>`).join("")}
    <pre id="results"></pre>
  </main>`;
  for (const preflight of [true, "on-demand", false] as const) {
    for (const layers of [false, true]) {
      const generator = await createGenerator({
        presets: [presetStandard({ preflight })],
        outputToCssLayers: layers,
        shortcuts: { base: "opacity:20@dark@surface-layered", nested: "base@surface-layered" },
      });
      const { css } = await generator.generate(`${probe} ${markup}`);
      const apply = new MagicString(".apply{@apply opacity:20@surface-layered opacity:80@surface-hairline;}.apply-nested{@apply nested@dark;}");
      await transformDirectives(apply, generator, {}, "surface.css");
      const assertions = ".weak,.tie[data-probe]{opacity:0.6}:where(.wrapper){opacity:0.6}";
      const output = `${css}${apply}${layers ? `@layer utilities{${assertions}}` : assertions}`;
      for (const optimized of [false, true]) {
        const styles = optimized ? transform({ filename: "surfaces.css", code: Buffer.from(output), minify: true }).code.toString() : output;
        pages.set(
          `/surface-conditions-${preflight}${layers ? "-layers" : ""}${optimized ? "-optimized" : ""}`,
          `<!doctype html><html class="${probe}"><meta charset="utf-8"><title>Root surface and radius assertions</title><style>html{font-size:16px}#pseudo::before{content:"probe"}${styles}</style>${markup}<script>window.regionResult=(${checkSurfaceConditions.toString()})(${!!preflight})</script></html>`,
        );
      }
    }
  }
  return pages;
}
