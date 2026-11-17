import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { resolveEntryConfig } from "../../../packages-engine/config/src/resolveEntryConfig";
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
  for (const id of ["root", "point", "outer", "plain", "nested", "empty", "unknown", "unconfigured", "explicit", "legacy"]) matches(id, "blue-900");
  check("nested ignores descendant dark mode", style("nested").opacity, "0.8");
  for (const role of roles) {
    const id = `role-${role}`;
    for (const selected of ["blue", "red"]) {
      root.setAttribute(`data-css-${role}`, selected);
      element(id).setAttribute(`data-css-${role}`, selected === "blue" ? "red" : "blue");
      matches(id, `${selected}-900`);
      matches(`all-${role}`, `${selected}-900`);
    }
  }
  for (const role of roles) root.setAttribute(`data-css-${role}`, role === "general" ? "cyan" : "red");
  for (const role of roles) matches(`all-${role}`, role === "general" ? "cyan-900" : "red-900");
  const focusedRole = element("role-focused");
  element("outer").setAttribute("data-css-focused", "blue");
  element("outer").append(focusedRole);
  focusedRole.removeAttribute("data-css-focused");
  matches("role-focused", "red-900");
  focusedRole.setAttribute("data-css-focused", "missing");
  root.setAttribute("data-css-neutral", "gray");
  matches("role-focused", "red-900");
  root.removeAttribute("data-css-focused");
  matches("role-focused", "red-900");
  root.setAttribute("data-css-focused", "blue");
  matches("role-focused", "red-900");
  root.setAttribute("data-css-focused", "missing");
  matches("role-focused", "red-900");
  element("outer").setAttribute("data-css-primary", "blue");
  matches("plain", "red-900");
  root.setAttribute("data-css-appearance", "dark");
  check("root appearance mutation reaches every descendant", style("nested").opacity, "0.2");
  matches("nested", "red-900");
  element("nested").removeAttribute("data-css-neutral");
  matches("nested", "red-900");
  element("nested").append(element("plain"));
  matches("plain", "red-900");
  for (const invalid of ["unknown", "", "yellow"]) {
    root.setAttribute("data-css-primary", invalid);
    matches("nested", "gold-950");
    matches("point", "gold-950");
  }
  root.removeAttribute("data-css-primary");
  matches("point", "gold-950");
  if (official) {
    const sample = element("component");
    for (const palette of ["red", "blue"]) {
      root.setAttribute("data-css-primary", palette);
      sample.setAttribute("data-css-primary", palette === "red" ? "blue" : "red");
      sample.append(reference);
      reference.style.color = `var(--color-${palette}-150)`;
      check(`Official color follows root ${palette}`, getComputedStyle(sample).backgroundColor, getComputedStyle(reference).color);
      reference.remove();
    }
    const focus = element("component-focus");
    check("palette selection does not focus the element", document.activeElement === focus, false);
    focus.focus();
    check("focus uses the existing focus-visible condition", focus.matches(":focus-visible"), true);
    check("custom focus indicator has an explicit style", style("component-focus").outlineStyle, "solid");
    check("custom focus indicator has an explicit width", style("component-focus").outlineWidth, "2px");
    for (const palette of ["gray", "blue"]) {
      root.setAttribute("data-css-primary", palette);
      root.setAttribute("data-css-neutral", palette === "gray" ? "blue" : "gray");
      focus.setAttribute("data-css-focused", palette === "gray" ? "blue" : "gray");
      sample.append(reference);
      reference.style.color = `var(--color-${palette}-900)`;
      check(`focus outline follows root ${palette}`, style("component-focus").outlineColor, getComputedStyle(reference).color);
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
  const entry = await resolveEntryConfig(
    `@presets "standard"; ${COLOR_ROLES.filter((role) => role !== "focused")
      .map((role) => `@${role} "red,blue,gold,slate,gray,cyan";`)
      .join(" ")}`,
    import.meta.dir,
  );
  for (const official of [false, true])
    for (const preflight of [true, "on-demand"] as const)
      for (const layers of [false, true]) {
        const generator = await createGenerator<Theme>({
          ...entry.config,
          presets: [presetStandard({ preflight }) as never, ...(entry.config.presets ?? []), ...(official ? [presetOfficial()] : [])],
          theme: {
            colors: { primary: { "900": "var(--color-gold-950)" } },
            preflightRoot: ["body", ".point"],
          },
          outputToCssLayers: layers,
        });
        const markup = `<body><p id="root" class="${probe}">Root</p><p id="point" class="point ${probe}">Point</p>
      <section id="outer" data-css-primary="red" data-css-appearance="dark" class="${probe}"><p id="plain" class="${probe}">Plain</p><p id="legacy" data-css-theme="old" class="${probe}">Retired marker</p>
      <div id="nested" data-css-neutral="slate" class="${probe}">Global selection</div><p id="empty" data-css-primary class="${probe}">Default</p><p id="unknown" data-css-primary="missing" class="${probe}">Unknown</p><p id="unconfigured" data-css-primary="yellow" class="${probe}">Undeclared</p><p id="explicit" data-css-primary="gold" class="${probe}">Original gold</p></section>
      ${COLOR_ROLES.map((role) => `<p id="role-${role}" data-css-${role}="blue" class="text-color:${role}-900">${role}</p>`).join("")}
      <section ${COLOR_ROLES.map((role) => `data-css-${role}="${role === "general" ? "cyan" : "red"}"`).join(" ")}>${COLOR_ROLES.map((role) => `<p id="all-${role}" class="text-color:${role}-900">${role}</p>`).join("")}</section>
      ${official ? '<p id="component" data-css-primary="red" class="bg-color:primary-150">Role color</p><input id="component-focus" aria-label="Focus color" data-css-focused="gray" class="outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:focused-900@focus-visible">' : ""}<pre id="results"></pre></body>`;
        const { css } = await generator.generate(markup);
        for (const optimized of [false, true]) {
          const output = optimized ? transform({ filename: "roles.css", code: Buffer.from(css), minify: true }).code.toString() : css;
          pages.set(
            `/roles-${official ? "official" : "standard"}-${preflight}${layers ? "-layers" : ""}${optimized ? "-optimized" : ""}`,
            `<!doctype html><html data-css-primary="blue" data-css-neutral="gray" data-css-appearance="light"><meta charset="utf-8"><style>${output}</style>${markup}<script>window.regionResult=(${checkRoles.toString()})(${JSON.stringify(COLOR_ROLES.filter((role) => role !== "focused"))},${official})</script></html>`,
          );
        }
      }
  return pages;
}

function checkFocusedDefaults(focus: "primary" | "neutral" | "blue") {
  const root = document.documentElement;
  const element = (id: string) => document.getElementById(id)!;
  const results: { name: string; passed: boolean; actual: string; expected: string }[] = [];
  const reference = document.createElement("i");
  let primary = "ink";
  // `palette` is what a neutral-following focus would show; the default focus
  // follows the root primary instead, and a fixed palette ignores both.
  const check = (id: string, palette: string, mode: string) => {
    const target = element(id);
    target.append(reference);
    const expectedPalette = id === "primary" ? palette : focus === "blue" ? "blue" : focus === "primary" ? primary : palette;
    reference.style.color = `var(--color-${expectedPalette}-900)`;
    const actual = getComputedStyle(target).color;
    const expected = getComputedStyle(reference).color;
    results.push({ name: `${mode}: ${id} follows ${expectedPalette}`, actual, expected, passed: actual === expected });
    reference.remove();
  };
  const focusTargets = ["root", "inherited", "nested", "local"];
  for (const mode of ["light", "dark"]) {
    root.setAttribute("data-css-appearance", mode);
    root.removeAttribute("data-css-primary");
    root.removeAttribute("data-css-neutral");
    root.removeAttribute("data-css-focused");
    primary = "ink";
    check("primary", "ink", mode);
    for (const id of focusTargets) check(id, "gray", mode);
    for (const selected of ["gray", "blue", "ink"]) {
      root.setAttribute("data-css-primary", selected);
      primary = selected;
      check("primary", selected, mode);
      for (const id of focusTargets) check(id, "gray", mode);
    }
    primary = "ink";
    for (const fallback of ["", "missing", "black", "red"]) {
      root.setAttribute("data-css-primary", fallback);
      check("primary", "ink", mode);
      check("root", "gray", mode);
    }
    root.removeAttribute("data-css-primary");
    check("primary", "ink", mode);
    root.setAttribute("data-css-neutral", "slate");
    root.removeAttribute("data-css-focused");
    const local = element("local");
    local.setAttribute("data-css-neutral", "blue");
    local.removeAttribute("data-css-focused");
    for (const id of focusTargets) check(id, "slate", mode);
    root.setAttribute("data-css-neutral", "gray");
    for (const id of focusTargets) check(id, "gray", mode);
    root.setAttribute("data-css-focused", "blue");
    check("nested", "gray", mode);
    local.setAttribute("data-css-neutral", "slate");
    for (const fallback of ["", "missing", "red", "blue"]) {
      local.setAttribute("data-css-focused", fallback);
      check("local", "gray", mode);
    }
    for (const fallback of ["", "missing", "red"]) {
      root.setAttribute("data-css-focused", fallback);
      check("local", "gray", mode);
    }
    root.removeAttribute("data-css-focused");
    check("local", "gray", mode);
    for (const fallback of ["", "missing", "sage"]) {
      root.setAttribute("data-css-neutral", fallback);
      check("local", "gray", mode);
    }
    root.removeAttribute("data-css-neutral");
    check("local", "gray", mode);
  }
  return { passed: results.every((result) => result.passed), count: results.length, results };
}

export async function focusedDefaultPages(): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  for (const official of [false, true])
    for (const preflight of [true, "on-demand"] as const)
      for (const focus of ["primary", "neutral", "blue"] as const) {
        const binding = focus === "primary" ? "" : `@custom focused "${focus}";`;
        const entry = await resolveEntryConfig(`@presets "standard"; @primary "ink,gray,blue"; @neutral "slate,blue,gray"; ${binding}`, import.meta.dir);
        const generator = await createGenerator<Theme>({
          ...entry.config,
          presets: [presetStandard({ preflight }) as never, ...(entry.config.presets ?? []), ...(official ? [presetOfficial()] : [])],
          outputToCssLayers: true,
        });
        const token = "text-color:focused-900";
        const markup = `<p id="primary" data-css-primary="blue" class="text-color:primary-900">Primary ignores descendant selection</p><p id="root" class="${token}">Root</p><section data-css-neutral="blue"><p id="inherited" class="${token}">Inherited</p><p id="nested" data-css-primary class="${token}">Ignored descendant marker</p></section><p id="local" data-css-neutral="blue" class="${token}">Local selection</p>`;
        const { css } = await generator.generate(markup);
        const optimized = transform({ filename: "focused-default.css", code: Buffer.from(css), minify: true }).code.toString();
        pages.set(
          `/focused-default-${official ? "official" : "standard"}-${preflight}${focus === "primary" ? "" : `-${focus}`}`,
          `<!doctype html><html><meta charset="utf-8"><style>${optimized}</style><body>${markup}<script>window.regionResult=(${checkFocusedDefaults.toString()})(${JSON.stringify(focus)})</script></body></html>`,
        );
      }
  return pages;
}
