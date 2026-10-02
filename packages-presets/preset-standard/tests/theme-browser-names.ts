import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src";

function checkNames(name: string) {
  const root = document.documentElement;
  const target = document.getElementById("target")!;
  const local = document.getElementById("local")!;
  const point = document.getElementById("point")!;
  const results: { name: string; passed: boolean; actual: string; expected: string }[] = [];
  const check = (name: string, actual: string, expected: string) => results.push({ name, actual, expected, passed: actual === expected });
  const color = (element: HTMLElement) => getComputedStyle(element).color;
  check("neutral document uses global base", color(target), "rgb(0, 0, 0)");
  root.setAttribute("data-css-appearance", name);
  check("literal mode name", color(target), "rgb(0, 0, 255)");
  root.setAttribute("data-css-appearance", "dark");
  check("dark mode", color(target), "rgb(0, 255, 255)");
  local.setAttribute("data-css-appearance", "paper mode");
  check("descendant default-mode marker is ignored", color(local), "rgb(0, 255, 255)");
  local.setAttribute("data-css-primary", "");
  check("descendant role marker is ignored", color(local), "rgb(0, 255, 255)");
  root.setAttribute("data-css-appearance", "paper mode");
  check("custom default mode uses global base", color(local), "rgb(0, 0, 0)");
  root.setAttribute("data-css-appearance", "warm\nmode");
  check("literal newline mode on html", color(local), "rgb(255, 165, 0)");
  local.setAttribute("data-css-appearance", "unknown");
  check("unknown descendant mode cannot reset root", color(local), "rgb(255, 165, 0)");
  root.setAttribute("data-css-appearance", "unknown");
  check("unknown root mode restores base", color(local), "rgb(0, 0, 0)");
  root.setAttribute("data-css-appearance", "dark");
  check("prefixed literal backslash variable", getComputedStyle(target).outlineColor, "rgb(255, 0, 0)");
  check("dependent alias follows selected root mode", getComputedStyle(target).borderTopColor, "rgb(0, 255, 255)");
  check("declaration point rebinds application variable", color(point), "rgb(128, 0, 128)");
  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  document.getElementById("results")!.textContent = JSON.stringify(report, null, 2);
  return report;
}

export async function literalNamePages(): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  const name = ' ocean "blue" \\61 😀 ';
  const utility = "text-color:$color-primary border-color:$color-alias";
  const variableUtility = String.raw`outline-color:[var(--T-brand\\61)]`;
  for (const preflight of [true, "on-demand"] as const) {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight, variablePrefix: "my-" })],
      configResolved(config) {
        config.theme = {
          defaultMode: "paper mode",
          semanticColors: { primary: "black", alias: "var(--color-primary)", external: "var(--app-color,green)" },
          preflightBase: { [String.raw`--T-brand\\61`]: "red" },
          preflightRoot: [":root", ".point"],
          modes: { "paper mode": { semanticColors: { primary: "red" } }, dark: { semanticColors: { primary: "cyan" } }, "warm\nmode": { semanticColors: { primary: "orange" } }, [name]: { semanticColors: { primary: "blue" } } },
        };
      },
    });
    const markup = '<p id="target" class="' + utility + " " + variableUtility + '">Root</p><p id="local" class="' + utility + '">Local</p><p id="point" class="point text-color:$color-external" style="--app-color:purple">Point</p><pre id="results"></pre>';
    const css = (await generator.generate(markup, { minify: true })).css;
    pages.set(preflight === true ? "/names" : "/names-on-demand", '<!doctype html><html><meta charset="utf-8"><title>Literal context names</title><style>' + css + "</style>" + markup + "<script>window.regionResult=(" + checkNames.toString() + ")(" + JSON.stringify(name) + ");</script></html>");
  }
  return pages;
}
