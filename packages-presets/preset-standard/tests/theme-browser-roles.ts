import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { presetOfficial } from "../../preset-official/src";
import { presetStandard, type Theme } from "../src";
import { COLOR_ROLES } from "../src/role-palettes";

function checkRoles(roles: readonly string[], official: boolean) {
  const root = document.documentElement;
  const element = (id: string) => document.getElementById(id)!;
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, actual, expected, passed: actual === expected });
  const style = (id: string) => getComputedStyle(element(id));
  const reference = document.createElement("i");
  const matches = (id: string, variable: string) => {
    element(id).append(reference);
    reference.style.color = `var(--color-${variable})`;
    check(`${id} follows ${variable}`, style(id).color, getComputedStyle(reference).color);
    reference.remove();
  };
  matches("root", "blue-900");
  matches("point", "blue-900");
  matches("outer", "red-900");
  matches("plain", "red-900");
  matches("nested", "blue-900");
  check("nested ignores intermediate dark mode", style("nested").opacity, "0.8");
  matches("empty", "gold-950");
  matches("unknown", "gold-950");
  matches("unconfigured", "gold-950");
  matches("explicit", "gold-900");
  matches("legacy", "red-900");
  check("retired theme does not create a mode region", style("legacy").opacity, "0.2");
  for (const role of roles) {
    const id = `role-${role}`;
    for (const selected of ["blue", "red"]) {
      element(id).setAttribute(`data-css-${role}`, selected);
      matches(id, `${selected}-900`);
    }
  }
  for (const role of roles) matches(`all-${role}`, role === "general" ? "cyan-900" : "red-900");
  element("outer").setAttribute("data-css-primary", "blue");
  matches("plain", "blue-900");
  root.setAttribute("data-css-primary", "red");
  matches("nested", "red-900");
  matches("point", "red-900");
  matches("empty", "gold-950");
  root.setAttribute("data-css-mode", "dark");
  check("root mode mutation reaches nested region", style("nested").opacity, "0.2");
  matches("nested", "red-900");
  element("nested").removeAttribute("data-css-neutral");
  matches("nested", "blue-900");
  element("nested").setAttribute("data-css-neutral", "slate");
  matches("nested", "red-900");
  element("nested").append(element("plain"));
  matches("plain", "red-900");
  root.setAttribute("data-css-primary", "unknown");
  matches("nested", "gold-950");
  root.removeAttribute("data-css-primary");
  matches("point", "gold-950");
  if (official) {
    const sample = element("semantic");
    sample.setAttribute("data-css-primary", "red");
    sample.append(reference);
    reference.style.color = "var(--color-red-150)";
    check("Official semantic alias rebinds on region root", getComputedStyle(sample).backgroundColor, getComputedStyle(reference).color);
    reference.remove();
    sample.setAttribute("data-css-primary", "blue");
    sample.append(reference);
    reference.style.color = "var(--color-blue-150)";
    check("Official semantic alias follows mutation", getComputedStyle(sample).backgroundColor, getComputedStyle(reference).color);
    reference.remove();
  }
  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  element("results").textContent = JSON.stringify(report, null, 2);
  return report;
}

export async function rolePalettePages(): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  const probe = "text-color:primary-900 opacity:20@dark opacity:80@light";
  for (const official of [false, true])
    for (const preflight of [true, "on-demand"] as const)
      for (const layers of [false, true]) {
        const generator = await createGenerator<Theme>({
          presets: [presetStandard({ preflight }) as never, ...(official ? [presetOfficial()] : [])],
          theme: {
            rolePalettes: Object.fromEntries(COLOR_ROLES.map((role) => [role, ["red", "blue", "gold", "slate", "gray", "cyan"]])),
            colors: { primary: { "900": "var(--color-gold-950)" } },
            preflightRoot: ["body", ".point"],
          },
          outputToCssLayers: layers,
        });
        const markup = `<body><p id="root" class="${probe}">Root</p><p id="point" class="point ${probe}">Point</p>
      <section id="outer" data-css-primary="red" data-css-mode="dark" class="${probe}"><p id="plain" class="${probe}">Plain</p><p id="legacy" data-css-theme="old" class="${probe}">Retired marker</p>
      <div id="nested" data-css-neutral="slate" class="${probe}">Root fallback</div><p id="empty" data-css-primary class="${probe}">Default</p><p id="unknown" data-css-primary="missing" class="${probe}">Unknown</p><p id="unconfigured" data-css-primary="yellow" class="${probe}">Undeclared</p><p id="explicit" data-css-primary="gold" class="${probe}">Original gold</p></section>
      ${COLOR_ROLES.map((role) => `<p id="role-${role}" data-css-${role}="blue" class="text-color:${role}-900">${role}</p>`).join("")}
      <section ${COLOR_ROLES.map((role) => `data-css-${role}="${role === "general" ? "cyan" : "red"}"`).join(" ")}>${COLOR_ROLES.map((role) => `<p id="all-${role}" class="text-color:${role}-900">${role}</p>`).join("")}</section>
      ${official ? '<p id="semantic" data-css-primary="red" class="bg-color:$color-primary-background">Semantic</p>' : ""}<pre id="results"></pre></body>`;
        const { css } = await generator.generate(markup);
        for (const optimized of [false, true]) {
          const output = optimized ? transform({ filename: "roles.css", code: Buffer.from(css), minify: true }).code.toString() : css;
          pages.set(
            `/roles-${official ? "official" : "standard"}-${preflight}${layers ? "-layers" : ""}${optimized ? "-optimized" : ""}`,
            `<!doctype html><html data-css-primary="blue" data-css-neutral="gray" data-css-mode="light"><meta charset="utf-8"><style>${output}</style>${markup}<script>window.regionResult=(${checkRoles.toString()})(${JSON.stringify(COLOR_ROLES)},${official})</script></html>`,
          );
        }
      }
  return pages;
}
