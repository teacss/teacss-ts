import { createGenerator } from "@teacss/core";
import { presetStandard, type Theme } from "../src";

function checkContrast() {
  const probe = document.createElement("span");
  document.body.append(probe);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { colorSpace: "srgb" })!;
  const luminance = (name: string) => {
    probe.style.color = `var(--color-${name})`;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = getComputedStyle(probe).color;
    context.fillRect(0, 0, 1, 1);
    const rgb = context.getImageData(0, 0, 1, 1).data;
    return [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
      const channel = rgb[index] / 255;
      return sum + weight * (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    }, 0);
  };
  const pairs: [string, string, number][] = [["neutral-950", "neutral-100", 4.5]];
  for (const role of ["primary", "neutral"]) {
    for (const step of ["150", "200", "300", "400"]) pairs.push([`${role}-950`, `${role}-${step}`, 4.5]);
    for (const step of ["900", "950"]) pairs.push([`${role}-100`, `${role}-${step}`, 4.5]);
    for (const background of ["neutral-100", "neutral-150"]) {
      pairs.push([`${role}-900`, background, 4.5], [`${role}-900`, background, 3]);
    }
  }
  for (const step of ["800", "850"]) pairs.push(["primary-100", `primary-${step}`, 4.5]);
  pairs.push(["primary-900", "primary-150", 4.5]);
  for (const role of ["success", "warning", "failure", "general", "focused"]) pairs.push([`${role}-950`, `${role}-150`, 4.5]);
  for (const background of ["neutral-100", "neutral-150"]) pairs.push(["focused-900", background, 3]);
  for (const step of ["150", "200", "300", "400"]) pairs.push(["lime-950", `lime-${step}`, 4.5]);
  for (const background of ["neutral-100", "neutral-150", "lime-150"]) pairs.push(["lime-900", background, 4.5]);
  const results = ["light", "dark"].flatMap((mode) => {
    document.documentElement.setAttribute("data-css-appearance", mode);
    const modePairs: [string, string, number][] = [...pairs];
    // Lime solids stay bright in both appearances and need dark foregrounds.
    const solidForegrounds = mode === "dark" ? ["lime-100", "neutral-100"] : ["lime-950", "neutral-950"];
    for (const foreground of solidForegrounds) {
      for (const step of ["800", "850"]) modePairs.push([foreground, `lime-${step}`, 4.5]);
    }
    return modePairs.map(([foreground, background, minimum]) => {
      const a = luminance(foreground);
      const b = luminance(background);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      return { name: `${mode}: ${foreground} / ${background}`, passed: ratio >= minimum, ratio, minimum };
    });
  });
  probe.remove();
  return { passed: results.every((result) => result.passed), count: results.length, results };
}

export async function contrastPage() {
  // Probes read every role and palette step through inline var() styles that
  // scanning cannot see, so this page needs the full variable table.
  const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: true }) as never] });
  const css = (await generator.generate("")).css;
  return `<!doctype html><html><meta charset="utf-8"><style>${css}</style><body><pre id="results"></pre><script>window.regionResult=(${checkContrast.toString()})();document.getElementById("results").textContent=JSON.stringify(window.regionResult,null,2);</script></body></html>`;
}
