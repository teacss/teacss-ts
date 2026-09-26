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
  const focusedRole = element("role-focused");
  root.setAttribute("data-css-focused", "red");
  element("outer").setAttribute("data-css-focused", "blue");
  element("outer").append(focusedRole);
  focusedRole.removeAttribute("data-css-focused");
  matches("role-focused", "blue-900");
  focusedRole.setAttribute("data-css-neutral", "gray");
  matches("role-focused", "red-900");
  root.setAttribute("data-css-focused", "blue");
  matches("role-focused", "blue-900");
  focusedRole.setAttribute("data-css-focused", "missing");
  matches("role-focused", "gray-900");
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
    const focus = element("semantic-focus");
    check("palette selection does not focus the element", document.activeElement === focus, false);
    focus.focus();
    check("focus uses the existing focus-visible condition", focus.matches(":focus-visible"), true);
    check("custom focus indicator has an explicit style", style("semantic-focus").outlineStyle, "solid");
    check("custom focus indicator has an explicit width", style("semantic-focus").outlineWidth, "2px");
    for (const palette of ["gray", "blue"]) {
      focus.setAttribute("data-css-focused", palette);
      sample.append(reference);
      reference.style.color = `var(--color-${palette}-900)`;
      check(`focus outline follows ${palette}`, style("semantic-focus").outlineColor, getComputedStyle(reference).color);
      reference.remove();
    }
    focus.blur();
    check("palette selection does not retain focus", focus.matches(":focus-visible"), false);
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
      ${official ? '<p id="semantic" data-css-primary="red" class="bg-color:$color-primary-background">Semantic</p><input id="semantic-focus" aria-label="Focus color" data-css-focused="gray" class="outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:$color-focused@focus-visible">' : ""}<pre id="results"></pre></body>`;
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

function checkFocusedDefaults(configured: boolean) {
  const root = document.documentElement;
  const element = (id: string) => document.getElementById(id)!;
  const results: { name: string; passed: boolean; actual: string; expected: string }[] = [];
  const reference = document.createElement("i");
  const check = (id: string, palette: string, mode: string) => {
    const target = element(id);
    target.append(reference);
    reference.style.color = `var(--color-${palette}-900)`;
    const actual = getComputedStyle(target).color;
    const expected = getComputedStyle(reference).color;
    results.push({ name: `${mode}: ${id} follows ${palette}`, actual, expected, passed: actual === expected });
    reference.remove();
  };
  for (const mode of ["light", "dark"]) {
    root.setAttribute("data-css-mode", mode);
    root.setAttribute("data-css-neutral", "slate");
    root.removeAttribute("data-css-focused");
    const local = element("local");
    local.setAttribute("data-css-neutral", "blue");
    local.removeAttribute("data-css-focused");
    check("root", "slate", mode);
    check("inherited", "blue", mode);
    check("nested", "slate", mode);
    check("local", "blue", mode);
    root.setAttribute("data-css-neutral", "gray");
    check("root", "gray", mode);
    check("nested", "gray", mode);
    check("local", "blue", mode);
    root.setAttribute("data-css-focused", "blue");
    check("nested", configured ? "blue" : "gray", mode);
    local.setAttribute("data-css-neutral", "slate");
    check("local", configured ? "blue" : "slate", mode);
    for (const fallback of ["", "missing", "red"]) {
      local.setAttribute("data-css-focused", fallback);
      check("local", "slate", mode);
    }
    local.setAttribute("data-css-focused", "blue");
    check("local", configured ? "blue" : "slate", mode);
    local.removeAttribute("data-css-focused");
    root.removeAttribute("data-css-focused");
    check("local", "slate", mode);
  }
  return { passed: results.every((result) => result.passed), count: results.length, results };
}

export async function focusedDefaultPages(): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  for (const official of [false, true])
    for (const preflight of [true, "on-demand"] as const)
      for (const configured of [false, true]) {
        const generator = await createGenerator<Theme>({
          presets: [presetStandard({ preflight }) as never, ...(official ? [presetOfficial()] : [])],
          theme: { rolePalettes: { neutral: ["slate", "blue", "gray"], ...(configured ? { focused: ["blue"] } : {}) } },
          outputToCssLayers: true,
        });
        const token = official ? "text-color:$color-focused" : "text-color:focused-900";
        const markup = `<p id="root" class="${token}">Root</p><section data-css-neutral="blue"><p id="inherited" class="${token}">Inherited</p><p id="nested" data-css-primary class="${token}">Nested region</p></section><p id="local" data-css-neutral="blue" class="${token}">Local selection</p>`;
        const { css } = await generator.generate(markup);
        const optimized = transform({ filename: "focused-default.css", code: Buffer.from(css), minify: true }).code.toString();
        pages.set(`/focused-default-${official ? "official" : "standard"}-${preflight}${configured ? "-configured" : ""}`, `<!doctype html><html><meta charset="utf-8"><style>${optimized}</style><body>${markup}<script>window.regionResult=(${checkFocusedDefaults.toString()})(${configured})</script></body></html>`);
      }
  return pages;
}
