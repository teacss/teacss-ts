import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { presetStandard } from "../src";

function checkScaling(breakpoint: number) {
  const root = document.documentElement;
  const element = (id: string) => document.getElementById(id)!;
  const style = (id: string) => getComputedStyle(element(id));
  const results: { name: string; actual: string; expected: string; passed: boolean }[] = [];
  const check = (name: string, actual: string, expected: string) => results.push({ name, actual, expected, passed: actual === expected });
  const sample = (label: string, unit: number) => {
    check(`${label}: numeric padding`, style("numeric").paddingTop, `${unit * 4}px`);
    check(`${label}: named gap`, style("named").gap, `${unit * 6}px`);
    check(`${label}: negative numeric`, style("negative").marginTop, `${-unit * 4}px`);
    check(`${label}: negative named`, style("negative-named").marginTop, `${-unit * 4}px`);
    check(`${label}: zero`, style("zero").paddingTop, "0px");
    check(`${label}: fixed length`, style("fixed").paddingTop, "16px");
    check(`${label}: physical width`, style("sized").width, `${unit * 6}px`);
    check(`${label}: logical block size`, style("sized").blockSize, `${unit * 4}px`);
    for (const [index, multiple] of [1, 2, 3, 4, 6, 8, 10, 12, 16].entries()) check(`${label}: ${index + 1}x`, style(`step-${index + 1}`).paddingTop, `${unit * multiple}px`);
    check(`${label}: descendant scaling alone does not recompute`, style("local").paddingTop, `${unit * 6}px`);
  };
  const viewport = () => {
    const factor = innerWidth >= breakpoint ? 0.5 : 1;
    sample(`viewport ${innerWidth}`, 4 * factor);
    check("configured breakpoint agrees with media", String(matchMedia(`(min-width:${breakpoint}px)`).matches), String(innerWidth >= breakpoint));
    const report = { passed: results.every((result) => result.passed), count: results.length, results };
    element("results").textContent = JSON.stringify(report, null, 2);
    (window as unknown as { regionResult: typeof report }).regionResult = report;
    return report;
  };
  viewport();
  root.style.setProperty("--scaling", "1");
  sample("explicit factor 1", 4);
  root.style.setProperty("--scaling", "0.5");
  sample("explicit factor 0.5", 2);
  root.setAttribute("data-css-primary", "red");
  root.setAttribute("data-css-appearance", "dark");
  sample("root colors preserve distances", 2);
  root.removeAttribute("data-css-primary");
  root.removeAttribute("data-css-appearance");
  element("numeric").setAttribute("data-css-primary", "blue");
  element("numeric").setAttribute("data-css-appearance", "light");
  sample("descendant color markers ignored", 2);
  root.style.setProperty("--spacing", "2px");
  root.style.setProperty("--scaling", "0.25");
  sample("explicit base replaces scaling formula", 2);
  root.style.setProperty("--spacing-4x", "16px");
  root.style.setProperty("--spacing-5x", "calc(var(--spacing) * 8)");
  check("fixed named override", style("step-4").paddingTop, "16px");
  check("custom named reference", style("step-5").paddingTop, "16px");
  root.style.setProperty("--spacing", "3px");
  check("fixed named override stays fixed", style("step-4").paddingTop, "16px");
  check("custom named reference follows base", style("step-5").paddingTop, "24px");
  for (const variable of ["--spacing-4x", "--spacing-5x", "--spacing", "--scaling"]) root.style.removeProperty(variable);
  root.classList.remove("$scaling:0.5@sm");
  sample("removing responsive class restores fallback", 4);
  root.classList.add("$scaling:0.5@sm");
  (window as unknown as { checkScalingViewport: () => ReturnType<typeof viewport> }).checkScalingViewport = viewport;
  return viewport();
}

export async function scalingPages(): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  const markup = `<main>
    <div id="numeric" class="p:4">Numeric</div><div id="named" class="d:flex gap:5x">Named</div>
    <div id="negative" class="m:-4">Negative</div><div id="negative-named" class="m:-4x">Negative named</div>
    <div id="zero" class="p:0">Zero</div><div id="fixed" class="p:[16px]">Fixed</div>
    <div id="sized" class="w:5x block-size:4"></div>
    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((step) => `<div id="step-${step}" class="p:${step}x"></div>`).join("")}
    <section style="--scaling:0.25"><div id="local" class="p:5x">Root value inherited</div></section>
    <pre id="results"></pre>
  </main>`;
  for (const preflight of [true, "on-demand", false] as const)
    for (const layers of [false, true])
      for (const breakpoint of [768, 900]) {
        const generator = await createGenerator({ presets: [presetStandard({ preflight, variablePrefix: "custom-" })], theme: { breakpoint: { sm: `${breakpoint}px` } }, outputToCssLayers: layers });
        const { css } = await generator.generate(`${markup} $scaling:0.5@sm`);
        const application =
          preflight === false
            ? "html{--spacing:calc(0.25rem * var(--scaling,1));--spacing-1x:var(--spacing);--spacing-2x:calc(var(--spacing)*2);--spacing-3x:calc(var(--spacing)*3);--spacing-4x:calc(var(--spacing)*4);--spacing-5x:calc(var(--spacing)*6);--spacing-6x:calc(var(--spacing)*8);--spacing-7x:calc(var(--spacing)*10);--spacing-8x:calc(var(--spacing)*12);--spacing-9x:calc(var(--spacing)*16)}"
            : "";
        for (const optimized of [false, true]) {
          const output = optimized ? transform({ filename: "spacing-scaling.css", code: Buffer.from(css), minify: true }).code.toString() : css;
          pages.set(
            `/scaling-${preflight}${layers ? "-layers" : ""}${breakpoint === 900 ? "-custom-sm" : ""}${optimized ? "-optimized" : ""}`,
            `<!doctype html><html class="$scaling:0.5@sm"><meta charset="utf-8"><title>Spacing scaling assertions</title><style>${output}${application}html{font-size:16px}main{padding:24px}#results{white-space:pre-wrap}</style>${markup}<script>window.regionResult=(${checkScaling.toString()})(${breakpoint});</script></html>`,
          );
        }
      }
  return pages;
}
