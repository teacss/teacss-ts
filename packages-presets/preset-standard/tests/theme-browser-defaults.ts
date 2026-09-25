import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { presetStandard, type Theme } from "../src";

function checkDefaults(preflight: boolean) {
  const root = document.documentElement;
  const element = (id: string) => document.getElementById(id)!;
  const results: { name: string; passed: boolean; actual: string; expected: string }[] = [];
  const check = (name: string, actual: string, expected: string) => results.push({ name, actual, expected, passed: actual === expected });
  const sample = (id: string, size: number, blur: number, timing: string) => {
    const style = getComputedStyle(element(id));
    check(`${id}: padding`, style.paddingTop, `${size}px`);
    check(`${id}: negative margin`, style.marginTop, `${-size}px`);
    check(`${id}: blur`, String(style.filter.includes(`blur(${blur}px)`)), "true");
    check(`${id}: drop shadow`, String(style.filter.includes("drop-shadow(")), "true");
    check(`${id}: backdrop blur`, style.backdropFilter, `blur(${blur}px)`);
    check(`${id}: transition timing`, style.transitionTimingFunction, timing);
    check(`${id}: animation timing`, style.animationTimingFunction, timing);
  };
  sample("default", 3, 4, "linear");
  check("positive space DEFAULT", getComputedStyle(element("space-first")).marginRight, "3px");
  check("negative space DEFAULT", getComputedStyle(element("negative-first")).marginRight, "-3px");
  if (preflight) {
    root.setAttribute("data-css-theme", "ocean");
    sample("default", 6, 8, "ease-in");
    sample("local", 9, 12, "ease-out");
    sample("mode-only", 6, 8, "ease-in");
    element("local").setAttribute("data-css-theme", "");
    sample("local", 3, 4, "linear");
    element("local").setAttribute("data-css-theme", "unknown");
    sample("local", 3, 4, "linear");
    root.removeAttribute("data-css-theme");
    sample("mode-only", 3, 4, "linear");
  } else {
    root.style.setProperty("--spacing", "6px");
    root.style.setProperty("--blur", "8px");
    root.style.setProperty("--timing", "ease-in");
    sample("default", 6, 8, "ease-in");
    element("local").style.cssText = "--spacing:9px;--blur:12px;--timing:ease-out";
    sample("local", 9, 12, "ease-out");
  }
  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  element("results").textContent = JSON.stringify(report, null, 2);
  return report;
}

export async function defaultScalePages(): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  const theme: Theme = {
    spacing: { DEFAULT: "3px" },
    blur: { DEFAULT: "4px" },
    dropShadow: { DEFAULT: ["0 0 2px red"] },
    timing: { DEFAULT: "linear" },
    themes: {
      ocean: { spacing: { DEFAULT: "6px" }, blur: { DEFAULT: "8px" }, timing: { DEFAULT: "ease-in" } },
      forest: { spacing: { DEFAULT: "9px" }, blur: { DEFAULT: "12px" }, timing: { DEFAULT: "ease-out" } },
    },
  };
  const classes = "p:DEFAULT m:-DEFAULT blur:DEFAULT backdrop-blur:DEFAULT drop-shadow:DEFAULT transition-timing:DEFAULT animation-timing:DEFAULT";
  const markup = `<div id="default" class="${classes}">Root</div><div id="local" data-css-theme="forest" class="${classes}"><div id="mode-only" data-css-mode="light" class="${classes}">Root fallback</div></div>
    <div class="space-x:DEFAULT"><span id="space-first">First</span><span>Last</span></div>
    <div class="space-x:-DEFAULT"><span id="negative-first">First</span><span>Last</span></div><pre id="results"></pre>`;
  for (const preflight of [true, "on-demand", false] as const) {
    for (const layers of [false, true]) {
      const generator = await createGenerator({ presets: [presetStandard({ preflight })], theme, outputToCssLayers: layers });
      const { css } = await generator.generate(markup);
      for (const optimized of [false, true]) {
        const output = optimized ? transform({ filename: "defaults.css", code: Buffer.from(css), minify: true }).code.toString() : css;
        const application = preflight === false ? ":root{--spacing:3px;--blur:4px;--drop-shadow:drop-shadow(0 0 2px red);--timing:linear}" : "";
        pages.set(
          `/defaults-${preflight}${layers ? "-layers" : ""}${optimized ? "-optimized" : ""}`,
          `<!doctype html><html><meta charset="utf-8"><title>DEFAULT scale assertions</title><style>${output}${application}</style>${markup}<script>window.regionResult=(${checkDefaults.toString()})(${!!preflight})</script></html>`,
        );
      }
    }
  }
  return pages;
}
