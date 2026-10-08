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
  const results = ["light", "dark"].flatMap((mode) => {
    document.documentElement.setAttribute("data-css-appearance", mode);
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
  // Probes read every role and palette step through inline var() styles that
  // scanning cannot see, so this page needs the full variable table.
  const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: true }) as never] });
  const css = (await generator.generate("")).css;
  return `<!doctype html><html><meta charset="utf-8"><style>${css}</style><body><pre id="results"></pre><script>window.regionResult=(${checkContrast.toString()})();document.getElementById("results").textContent=JSON.stringify(window.regionResult,null,2);</script></body></html>`;
}

// Data-dense color profile (docs/specs/data-dense-color-profile.md §2.2–2.5, §9):
// one markup for both modes, so every form of the vocabulary must pass in
// light and dark, for a dark primary (ink), the bright brand primary (lime),
// the four state defaults, and every built-in family as a candidate.
function checkDenseContrast(families: string[]) {
  const root = document.documentElement;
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
  const results: { name: string; passed: boolean; ratio: number; minimum: number }[] = [];
  const check = (label: string, foreground: string, background: string, minimum: number) => {
    const a = luminance(foreground);
    const b = luminance(background);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    results.push({ name: `${label}: ${foreground} / ${background}`, passed: ratio >= minimum, ratio: Math.round(ratio * 100) / 100, minimum });
  };
  // The value: 900 text, icons and lines on the structure surfaces.
  const value = (label: string, role: string) => {
    for (const ground of ["neutral-100", "neutral-150"]) {
      for (const text of ["neutral-950", "neutral-900", `${role}-900`]) check(label, text, ground, 4.5);
      check(label, "neutral-800", ground, 3);
      check(label, `${role}-900`, ground, 3);
      check(label, "focused-900", ground, 3);
    }
  };
  // The standard face: 900 under neutral-100, 950 when hovered; the soft tint: 950 on 200.
  const faces = (label: string, role: string) => {
    check(label, "neutral-100", `${role}-900`, 4.5);
    check(label, "neutral-100", `${role}-950`, 4.5);
    check(label, `${role}-950`, `${role}-200`, 4.5);
  };
  for (const mode of ["light", "dark"]) {
    root.setAttribute("data-css-appearance", mode);
    for (const primary of ["ink", "lime"]) {
      root.setAttribute("data-css-primary", primary);
      root.setAttribute("data-css-focused", primary);
      const label = `${mode} primary=${primary}`;
      value(label, "primary");
      faces(label, "primary");
      // The brand face: 000 on 800, 850 when hovered (Radix step 9 level).
      for (const solid of ["primary-800", "primary-850"]) check(label, "primary-000", solid, 3);
      // Selection: content keeps its neutral text on the primary tint.
      for (const tint of ["primary-200", "primary-300"]) for (const text of ["neutral-950", "neutral-900"]) check(label, text, tint, 4.5);
    }
    root.removeAttribute("data-css-primary");
    root.removeAttribute("data-css-focused");
    for (const state of ["success", "warning", "failure", "general"]) {
      value(`${mode} ${state}`, state);
      faces(`${mode} ${state}`, state);
    }
    for (const family of families) {
      const label = `${mode} family`;
      for (const ground of ["gray-100", "gray-150"]) check(label, `${family}-900`, ground, 4.5);
      check(label, "gray-100", `${family}-900`, 4.5);
      check(label, "gray-100", `${family}-950`, 4.5);
      check(label, `${family}-950`, `${family}-200`, 4.5);
      check(label, `${family}-000`, `${family}-800`, 3);
    }
  }
  probe.remove();
  return { passed: results.every((result) => result.passed), count: results.length, results };
}

export async function denseContrastPage() {
  const { resolveEntryConfig } = await import("../../../packages-engine/config/src/resolveEntryConfig");
  const { BUILTIN_ROLE_PALETTES } = await import("../src/role-palettes");
  const entry = await resolveEntryConfig('@presets "standard"; @primary "ink,lime"; @focused "ink,lime";', import.meta.dir);
  const generator = await createGenerator<Theme>({ ...entry.config, presets: [presetStandard({ preflight: true }) as never, ...(entry.config.presets ?? [])] });
  const css = (await generator.generate("")).css;
  return `<!doctype html><html><meta charset="utf-8"><style>${css}</style><body><pre id="results"></pre><script>window.regionResult=(${checkDenseContrast.toString()})(${JSON.stringify(BUILTIN_ROLE_PALETTES)});document.getElementById("results").textContent=JSON.stringify(window.regionResult,null,2);</script></body></html>`;
}
