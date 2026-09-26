import { createGenerator } from "@teacss/core";
import { presetOfficial } from "../../preset-official/src";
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
  const pairs: [string, string, number][] = [["foreground", "background", 4.5]];
  for (const role of ["primary", "neutral"]) {
    for (const suffix of ["background", "background-hover", "background-active"]) pairs.push([`${role}-foreground`, `${role}-${suffix}`, 4.5]);
    for (const suffix of ["solid", "solid-hover"]) pairs.push([`${role}-solid-foreground`, `${role}-${suffix}`, 4.5]);
    for (const background of ["background", "neutral-background"]) {
      pairs.push([role, background, 4.5], [`${role}-border-strong`, background, 3]);
    }
  }
  pairs.push(["primary", "primary-background", 4.5]);
  for (const role of ["success", "warning", "failure", "general", "focused"]) pairs.push([`${role}-foreground`, `${role}-background`, 4.5]);
  for (const background of ["background", "neutral-background"]) pairs.push(["focused", background, 3]);
  const results = ["light", "dark"].flatMap((mode) => {
    document.documentElement.setAttribute("data-css-mode", mode);
    return pairs.map(([foreground, background, minimum]) => {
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
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as never, presetOfficial()] });
  const css = (await generator.generate("")).css;
  return `<!doctype html><html><meta charset="utf-8"><style>${css}</style><body><pre id="results"></pre><script>window.regionResult=(${checkContrast.toString()})();document.getElementById("results").textContent=JSON.stringify(window.regionResult,null,2);</script></body></html>`;
}
