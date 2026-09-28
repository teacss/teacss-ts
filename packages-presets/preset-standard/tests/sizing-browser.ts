/** Run with Bun; every route publishes computed-style assertions to window.sizingResult. */
import { cn } from "@teacss/classes";
import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { presetStandard } from "../src";

const families = [
  ["dimensions", "w", "h", "width", "height"],
  ["min-dimensions", "min-w", "min-h", "min-width", "min-height"],
  ["max-dimensions", "max-w", "max-h", "max-width", "max-height"],
  ["size", "inline-size", "block-size", "inline-size", "block-size"],
  ["min-size", "min-inline-size", "min-block-size", "min-inline-size", "min-block-size"],
  ["max-size", "max-inline-size", "max-block-size", "max-inline-size", "max-block-size"],
] as const;
type Probe = { id: string; expected: Record<string, string> };
const probes: Probe[] = [];
const tokens = new Set<string>();
let markup = "";

function add(className: string, expected: Record<string, string>, writingMode = "horizontal-tb", direction = "ltr") {
  const id = `sizing-${probes.length}`;
  probes.push({ id, expected });
  for (const token of className.split(" ")) tokens.add(token);
  // Each target inherits writing mode and direction from its own nested context.
  markup += `<section style="writing-mode:${writingMode};direction:${direction}"><div id="${id}" class="${className}"></div></section>`;
}

for (const [writingMode, direction] of [
  ["horizontal-tb", "ltr"],
  ["horizontal-tb", "rtl"],
  ["vertical-rl", "ltr"],
  ["vertical-rl", "rtl"],
  ["vertical-lr", "ltr"],
  ["vertical-lr", "rtl"],
]) {
  for (const [combined, first, second, firstProperty, secondProperty] of families) {
    const physical = combined.includes("dimensions");
    const firstViewport = physical || writingMode === "horizontal-tb" ? "viewport-width" : "viewport-height";
    const secondViewport = physical || writingMode === "horizontal-tb" ? "viewport-height" : "viewport-width";
    add(`${combined}:screen`, { [firstProperty]: firstViewport, [secondProperty]: secondViewport }, writingMode, direction);
    for (const important of ["", "!"]) {
      for (const condition of ["", "@md"]) {
        const pair = `${combined}:24px${important}${condition}`;
        const axisOne = `${first}:32px${important}${condition}`;
        const axisTwo = `${second}:40px${important}${condition}`;
        add(`${pair} ${axisOne}`, { [firstProperty]: "32px", [secondProperty]: "24px" }, writingMode, direction);
        add(`${pair} ${axisTwo}`, { [firstProperty]: "24px", [secondProperty]: "40px" }, writingMode, direction);
        for (const className of [`${pair} ${axisOne} ${axisTwo}`, cn(pair, axisOne, axisTwo)]) add(className, { [firstProperty]: "32px", [secondProperty]: "40px" }, writingMode, direction);
      }
    }
  }
  const logicalWidth = writingMode === "horizontal-tb" ? "32px" : "24px";
  const logicalHeight = writingMode === "horizontal-tb" ? "24px" : "32px";
  add("dimensions:24px inline-size:32px", { width: logicalWidth, height: logicalHeight }, writingMode, direction);
  add("dimensions:24px size:40px", { width: "40px", height: "40px" }, writingMode, direction);
  add("size:24px w:32px", { width: "32px", height: "24px" }, writingMode, direction);
}

function checkSizing(checks: Probe[]) {
  const failures: { id: string; property: string; expected: string; actual: string }[] = [];
  let count = 0;
  for (const { id, expected } of checks) {
    const style = getComputedStyle(document.getElementById(id)!);
    for (const [property, value] of Object.entries(expected)) {
      count++;
      const actual = style.getPropertyValue(property);
      const resolved = value === "viewport-width" ? `${innerWidth}px` : value === "viewport-height" ? `${innerHeight}px` : value;
      if (actual !== resolved) failures.push({ id, property, expected: resolved, actual });
    }
  }
  const result = { passed: failures.length === 0, count, failures };
  (window as typeof window & { sizingResult?: unknown }).sizingResult = result;
  document.getElementById("results")!.textContent = JSON.stringify(result);
}

const pages = new Map<string, string>();
for (const outputToCssLayers of [false, true]) {
  for (const optimized of [false, true]) {
    const generator = await createGenerator({ presets: [presetStandard()], outputToCssLayers });
    let { css } = await generator.generate(tokens);
    if (optimized) css = transform({ filename: "sizing.css", code: Buffer.from(css), minify: true }).code.toString();
    const path = `/${[outputToCssLayers && "layers", optimized && "optimized"].filter(Boolean).join("-")}`;
    pages.set(
      path,
      `<!doctype html><html style="writing-mode:vertical-lr;direction:rtl"><meta charset="utf-8"><title>TeaCSS sizing assertions</title><style>${css}section{position:absolute;left:0;top:0}#results{writing-mode:horizontal-tb;direction:ltr}</style><body>${markup}<pre id="results"></pre><script>(${checkSizing.toString()})(${JSON.stringify(probes)})</script></body></html>`,
    );
  }
}
const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: (request) => new Response(pages.get(new URL(request.url).pathname) ?? "Not found", { headers: { "content-type": "text/html" } }) });
console.log(`Sizing assertions: ${server.url} (routes: ${[...pages.keys()].join(", ")}; viewport width >= 1024px)`);
