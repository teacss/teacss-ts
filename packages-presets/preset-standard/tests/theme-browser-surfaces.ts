import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createGenerator, splitClassTokens } from "@teacss/core";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveEntryConfig } from "../../../packages-engine/config/src/resolveEntryConfig";
import { DensityPage } from "../../../stories/concepts/density/DensityPage";
import { ReportPage } from "../../../stories/concepts/report/ReportPage";

function checkSurfaces() {
  const root = document.documentElement;
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, actual, expected, passed: JSON.stringify(actual) === JSON.stringify(expected) });
  const families: Record<string, string> = { office: "indigo", retail: "teal", residential: "gold", industrial: "plum", other: "brown", occupancy: "sky", up: "teal", down: "plum" };
  const meanings = Array.from(document.querySelectorAll<HTMLElement>("[data-meaning]"));
  const reference = document.createElement("span");
  document.body.append(reference);
  const targetColor = (name: string) => {
    reference.style.color = `var(--color-${name})`;
    return getComputedStyle(reference).color;
  };
  const color = (element: HTMLElement) => {
    const style = getComputedStyle(element);
    return element.className.includes("bg-color:") ? style.backgroundColor : style.color;
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { colorSpace: "srgb" })!;
  const luminance = (value: string) => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    const rgb = context.getImageData(0, 0, 1, 1).data;
    return [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
      const channel = rgb[index] / 255;
      return sum + weight * (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    }, 0);
  };
  check("real density and report have meaning probes", meanings.length > 30, true);
  let light: string[] = [];
  for (const mode of ["light", "dark"]) {
    root.setAttribute("data-css-appearance", mode);
    root.setAttribute("data-css-primary", "ink");
    const baseline = meanings.map(color);
    if (mode === "light") light = baseline;
    else
      check(
        "global mode flips dictionary values",
        baseline.some((value, index) => value !== light[index]),
        true,
      );
    for (const meaning of meanings) {
      const name = meaning.dataset.meaning!;
      const [family, step] = name.split("-");
      const physical = `${families[family] ?? family}-${step}`;
      check(`${mode} ${name}: physical target is emitted`, !!getComputedStyle(root).getPropertyValue(`--color-${physical}`).trim(), true);
      check(`${mode} ${name}: real element equals target`, color(meaning), targetColor(physical));
      check(`${mode} ${name}: color is visible`, color(meaning) !== "rgba(0, 0, 0, 0)", true);
    }
    for (const family of ["office", "retail", "residential", "industrial", "other", "occupancy"]) {
      const name = `${family}-${family === "occupancy" ? "300" : "900"}`;
      const density = document.querySelector<HTMLElement>(`#density-surface [data-meaning="${name}"]`)!;
      const report = document.querySelector<HTMLElement>(`#report-surface [data-meaning="${name}"]`)!;
      check(`${mode} ${name}: both surfaces agree`, color(density), color(report));
    }
    for (const primary of ["ink", "lime", "ink"]) {
      root.setAttribute("data-css-primary", primary);
      check(`${mode} ${primary}: all data colors stay fixed`, meanings.map(color), baseline);
      const focus = document.querySelector<HTMLInputElement>('#density-surface input[name="city"]')!;
      focus.focus();
      const outline = getComputedStyle(focus).outlineColor;
      check(`${mode} ${primary}: focus-visible is active`, focus.matches(":focus-visible"), true);
      check(`${mode} ${primary}: focus follows primary`, outline, targetColor(`${primary}-900`));
      root.setAttribute("data-css-focused", "blue");
      check(`${mode} ${primary}: removed attribute has no effect`, getComputedStyle(focus).outlineColor, outline);
      root.removeAttribute("data-css-focused");
      for (const background of ["neutral-100", "neutral-150"]) {
        const a = luminance(outline);
        const b = luminance(targetColor(background));
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        check(`${mode} ${primary}: focus contrast on ${background} (${ratio.toFixed(2)})`, ratio >= 3, true);
      }
    }
  }
  reference.remove();
  return { passed: results.every((result) => result.passed), count: results.length, results };
}

export async function dataSurfacePage() {
  const root = resolve(import.meta.dir, "../../..");
  const entryFile = resolve(root, "index.css");
  const { config } = await resolveEntryConfig(readFileSync(entryFile, "utf8"), root, entryFile);
  const markup = `<main id="density-surface">${renderToStaticMarkup(createElement(DensityPage))}</main><main id="report-surface">${renderToStaticMarkup(createElement(ReportPage))}</main>`;
  const tokens = new Set([...markup.matchAll(/\bclass="([^"]*)"/g)].flatMap((match) => splitClassTokens(match[1].replaceAll("&amp;", "&"))));
  const generator = await createGenerator(config);
  const { css } = await generator.generate(tokens);
  return `<!doctype html><html lang="zh-CN" data-css-appearance="light"><meta charset="utf-8"><title>Real data surfaces</title><style>${css}</style><body>${markup}<script>window.regionResult=(${checkSurfaces.toString()})();</script></body></html>`;
}
