import { describe, expect, test } from "bun:test";
import { resolveEntryConfig } from "@teacss/config";
import { createGenerator, mergeDeep } from "@teacss/core";
import { presetStandard } from "../src/index";
import { COLOR_ROLES, COLOR_STEPS, ROLE_DEFAULTS } from "../src/role-palettes";
import { theme } from "../src/themes";
import type { Theme } from "../src/types";
import { assertRule } from "./testers";

async function roleConfig(lists: string, theme: Theme = {}) {
  const { config } = await resolveEntryConfig(`@presets "standard"; ${lists}`, import.meta.dir);
  return { ...config, presets: [presetStandard({ preflight: "on-demand" }), ...config.presets!], theme: mergeDeep(config.theme, theme) };
}

assertRule("bg-color:primary-150", ".bg-color\\:primary-150{background-color:var(--color-primary-150);}");
assertRule("bg-color:ink-800", ".bg-color\\:ink-800{background-color:var(--color-ink-800);}");
assertRule("text-color:ink-950", ".text-color\\:ink-950{color:var(--color-ink-950);}");
assertRule("text-color:neutral-950", ".text-color\\:neutral-950{color:var(--color-neutral-950);}");
assertRule("border-color:failure-900", ".border-color\\:failure-900{border-color:var(--color-failure-900);}");
assertRule("outline-color:focused-900@focus-visible", ".outline-color\\:focused-900\\@focus-visible:focus-visible{outline-color:var(--color-focused-900);}");
assertRule("outline-color:focused-900@focused", "");
assertRule("bg-color:primary", "");
assertRule("bg-color:primary-13", "");
assertRule("bg-color:gold", ".bg-color\\:gold{background-color:gold;}");

test("Standard owns 91 role steps and an empty semantic namespace", () => {
  expect(Object.keys(theme.colors)).toHaveLength(39);
  expect(theme.semanticColors).toEqual({});
  for (const role of COLOR_ROLES) for (const step of COLOR_STEPS) expect((theme.colors as Record<string, Record<string, string>>)[role][step]).toBe(step === "000" ? `var(--color-${ROLE_DEFAULTS[role]}-000, white)` : `var(--color-${ROLE_DEFAULTS[role]}-${step})`);
});

test("default role palettes expose all 13 ink, gray and primary-following focus steps in both modes", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const { css } = await generator.generate("");
  const base = css.match(/:where\(html\)\{([^}]*)\}/)?.[1];
  const dark = css.match(/:where\(html\[data-css-appearance="dark"\]\)\{([^}]*)\}/)?.[1];
  for (const step of COLOR_STEPS) {
    const fallback = step === "000" ? ", white" : "";
    expect(base).toContain(`--color-primary-${step}:var(--color-ink-${step}${fallback})`);
    expect(base).toContain(`--color-neutral-${step}:var(--color-gray-${step}${fallback})`);
    expect(base).toContain(`--color-focused-${step}:var(--color-primary-${step}${fallback})`);
    expect(base).toContain(`--color-ink-${step}:${theme.colors.ink[step]}`);
    expect(dark).toContain(`--color-ink-${step}:${theme.modes.dark.colors.ink[step]}`);
  }
  expect(css).not.toContain('[data-css-primary="ink"]');
});

test("on-demand defaults retain ink fills and an ink focus without unused palette steps", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand" })] });
  const { css } = await generator.generate("bg-color:primary-800 text-color:primary-100 outline-color:focused-900@focus-visible");
  for (const step of ["100", "800", "900"]) {
    expect(css).toContain(`--color-primary-${step}:var(--color-ink-${step})`);
    expect(css).toContain(`--color-ink-${step}:`);
  }
  expect(css).toContain("--color-focused-900:var(--color-primary-900)");
  for (const name of ["ink-850", "primary-850", "neutral-900", "gray-900", "sage-900", "blue-800"]) expect(css).not.toContain(`--color-${name}:`);
});

test("focus defaults follow primary selections", async () => {
  const generator = await createGenerator(await roleConfig('@primary "blue";'));
  const { css } = await generator.generate("outline-color:focused-900@focus-visible");
  expect(css).toContain("--color-focused-900:var(--color-primary-900)");
  expect(css).toContain("--color-primary-900:var(--color-blue-900)");
  expect(css).not.toContain("--color-neutral-900:");
});

test("an explicit neutral focus follows neutral selections", async () => {
  const generator = await createGenerator(await roleConfig('@neutral "slate"; @custom focused "neutral";'));
  const { css } = await generator.generate("outline-color:focused-900@focus-visible");
  expect(css).toContain("--color-focused-900:var(--color-neutral-900)");
  expect(css).toContain("--color-neutral-900:var(--color-gray-900)");
  expect(css).toContain("--color-neutral-900:var(--color-slate-900)");
  expect(css).toContain("--color-slate-900:");
  expect(css).toContain("--color-gray-900:");
  expect(css).not.toContain("--color-sage-900:");
  expect(css).not.toContain("--color-neutral-150:");
  expect(css).not.toContain("--color-focused-150:");
});

test("role output puts state colors after primary and neutral", async () => {
  const order: typeof COLOR_ROLES = ["primary", "neutral", "focused", "success", "warning", "failure", "general"];
  expect(COLOR_ROLES).toEqual(order);
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const { css } = await generator.generate("");
  const positions = order.map((role) => css.indexOf(`--color-${role}-100:`));
  expect(positions.every((position, index) => position >= 0 && (index === 0 || position > positions[index - 1]))).toBe(true);
});

test("on-demand selection follows default and configured dependencies without consuming unused roles", async () => {
  const gen = await createGenerator(await roleConfig('@primary "red,blue"; @success "orange";', { semanticColors: { surface: "var(--color-primary-150)" } }));
  const { css } = await gen.generate("bg-color:$color-surface", { minify: true });
  for (const name of ["primary", "ink", "red", "blue"]) expect(css).toContain(`--color-${name}-150:`);
  expect(css).not.toContain("--color-gray-150:");
  expect(css).not.toContain("--color-gold-150:");
  expect(css).not.toContain("--color-primary-900:");
  expect(css).not.toContain("--color-orange-150:");
  expect(css).toContain('[data-css-primary="red"]');
  expect(css).not.toContain("data-css-theme");
});

test("invalid role sources and retired themes fail before generation", async () => {
  for (const patch of [
    { rolePalettes: { primary: ["missing"] } },
    { rolePalettes: { primary: ["neutral"] } },
    { rolePalettes: { primary: ["focused"] } },
    { rolePalettes: { focused: ["missing"] } },
    { rolePalettes: { info: ["blue"] } },
    { themes: {} },
    { modes: { dark: { rolePalettes: { primary: ["red"] } } } },
    { rolePalettes: { primary: ["red"] }, modes: { dark: { colors: { red: { "900": "var(--color-primary-900)" } } } } },
  ]) {
    await expect(createGenerator({ presets: [presetStandard()], theme: patch })).rejects.toThrow();
  }
});

test("focused is fixed by the site without selectable alternatives", async () => {
  const generator = await createGenerator(await roleConfig('@custom focused "blue";'));
  const { css } = await generator.generate("outline-color:focused-900@focus-visible");
  expect(css).not.toContain("--color-focused-900:var(--color-neutral-900)");
  expect(css).toContain("--color-focused-900:var(--color-blue-900)");
  expect(css).not.toContain("data-css-focused");
  expect(css).not.toContain("--color-neutral-900:");
  expect(css).not.toContain("--color-gray-900:");
  expect(css).toContain("--color-blue-900:");
  expect(css).not.toContain("--color-focused-150:");
  expect(css).not.toContain("--color-primary-900:");
});

test("CSS list replacement retains independent prepared snapshots and failed updates", async () => {
  const gen = await createGenerator(await roleConfig('@neutral "slate";'));
  const initial = (await gen.generate("bg-color:primary-150 bg-color:neutral-150")).css;
  expect(initial).not.toContain("--color-primary-150:var(--color-red-150)");
  expect(initial).toContain("--color-neutral-150:var(--color-slate-150)");
  const prepared = await gen.prepareConfig(await roleConfig('@primary "blue";'));
  expect((await prepared.generator.generate("bg-color:primary-150")).css).toContain("--color-primary-150:var(--color-blue-150)");
  expect((await gen.generate("bg-color:primary-150 bg-color:neutral-150")).css).toBe(initial);
  expect(gen.commitConfig(prepared)).toBe(true);
  await expect(roleConfig('@primary "missing";')).rejects.toThrow();
  expect((await gen.generate("bg-color:primary-150")).css).toContain("--color-primary-150:var(--color-blue-150)");
  await gen.setConfig(await roleConfig(""));
  expect((await gen.generate("bg-color:primary-150")).css).not.toContain("--color-primary-150:var(--color-blue-150)");
});

describe("000: text on solids (Radix contrast color)", () => {
  test("every built-in family declares 000; bright families use dark text in both modes, ink flips", () => {
    const families = Object.keys(theme.colors).filter((name) => !Object.hasOwn(ROLE_DEFAULTS, name));
    expect(families).toHaveLength(32);
    for (const name of families) expect((theme.colors as Record<string, Record<string, string>>)[name]["000"]).toBeString();
    for (const name of ["sky", "mint", "lime", "yellow", "amber"] as const) {
      expect(theme.colors[name]["000"]).toBe(theme.colors[name]["950"]);
      expect((theme.modes.dark.colors as Record<string, Record<string, string>>)[name]["000"]).toBeUndefined();
    }
    for (const name of ["red", "jade", "blue", "gray"] as const) expect(theme.colors[name]["000"]).toBe("oklch(100% 0 0)");
    expect(theme.colors.ink["000"]).toBe("oklch(100% 0 0)");
    expect(theme.modes.dark.colors.ink["000"]).toBe(theme.modes.dark.colors.ink["100"]);
  });

  test("family and role 000 resolve like any step, with opacity", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })] });
    const { css } = await generator.generate("text-color:lime-000 text-color:primary-000 text-color:failure-000/50", { preflights: false });
    expect(css).toContain("color:var(--color-lime-000)");
    expect(css).toContain("color:var(--color-primary-000)");
    expect(css).toContain("color-mix(in oklab, var(--color-failure-000) 50%, transparent)");
  });

  test("a family without 000 falls back to white; other missing steps still emit nothing", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })], theme: { colors: { brand: { "800": "#0f766e" } } } });
    const { css } = await generator.generate("text-color:brand-000 text-color:brand-900", { preflights: false });
    expect(css).toContain("color:var(--color-brand-000, white)");
    expect(css).not.toContain("brand-900");
  });

  test("role candidates carry 000 with the white fallback", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: true })], theme: {} });
    const entry = await resolveEntryConfig('@presets "standard"; @primary "lime,ink";', import.meta.dir);
    const scoped = await createGenerator<Theme>({ ...entry.config, presets: [presetStandard({ preflight: true }) as never, ...(entry.config.presets ?? [])] });
    const { css } = await scoped.generate("");
    expect(css).toContain("--color-primary-000:var(--color-lime-000, white)");
    expect(css).toContain(`--color-lime-000:${theme.colors.lime["000"]}`);
    expect((await generator.generate("")).css).toContain("--color-primary-000:var(--color-ink-000, white)");
  });

  test("on-demand emits 000 only when referenced", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand" })] });
    expect((await generator.generate("bg-color:primary-800")).css).not.toContain("-000");
    const { css } = await generator.generate("bg-color:primary-800 text-color:primary-000");
    expect(css).toContain("--color-primary-000:var(--color-ink-000, white)");
    expect(css).toContain(`--color-ink-000:${theme.colors.ink["000"]}`);
  });
});
