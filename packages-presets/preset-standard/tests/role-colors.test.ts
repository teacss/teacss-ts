import { expect, test } from "bun:test";
import { resolveEntryConfig } from "@teacss/config";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src/index";
import { COLOR_ROLES, COLOR_STEPS, ROLE_DEFAULTS } from "../src/role-palettes";
import { theme } from "../src/themes";
import type { Theme } from "../src/types";
import { assertRule } from "./testers";

async function roleConfig(lists: string, theme: Theme = {}) {
  const { config } = await resolveEntryConfig(`@presets "standard"; ${lists}`, import.meta.dir);
  return { ...config, presets: [presetStandard({ preflight: "on-demand" }), ...config.presets!], theme };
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

test("Standard owns 84 role steps and an empty semantic namespace", () => {
  expect(Object.keys(theme.colors)).toHaveLength(39);
  expect(theme.semanticColors).toEqual({});
  for (const role of COLOR_ROLES) for (const step of COLOR_STEPS) expect((theme.colors as Record<string, Record<string, string>>)[role][step]).toBe(`var(--color-${ROLE_DEFAULTS[role]}-${step})`);
});

test("default role palettes expose all 12 ink, gray and inherited focus steps in both modes", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const { css } = await generator.generate("");
  const base = css.match(/:where\(html\)\{([^}]*)\}/)?.[1];
  const dark = css.match(/:where\(html\[data-css-appearance="dark"\]\)\{([^}]*)\}/)?.[1];
  for (const step of COLOR_STEPS) {
    expect(base).toContain(`--color-primary-${step}:var(--color-ink-${step})`);
    expect(base).toContain(`--color-neutral-${step}:var(--color-gray-${step})`);
    expect(base).toContain(`--color-focused-${step}:var(--color-neutral-${step})`);
    expect(base).toContain(`--color-ink-${step}:${theme.colors.ink[step]}`);
    expect(dark).toContain(`--color-ink-${step}:${theme.modes.dark.colors.ink[step]}`);
  }
  expect(css).not.toContain('[data-css-primary="ink"]');
});

test("on-demand defaults retain ink fills and gray focus without unused palette steps", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand" })] });
  const { css } = await generator.generate("bg-color:primary-800 text-color:primary-100 outline-color:focused-900@focus-visible");
  for (const step of ["100", "800"]) {
    expect(css).toContain(`--color-primary-${step}:var(--color-ink-${step})`);
    expect(css).toContain(`--color-ink-${step}:`);
  }
  expect(css).toContain("--color-focused-900:var(--color-neutral-900)");
  expect(css).toContain("--color-neutral-900:var(--color-gray-900)");
  expect(css).toContain("--color-gray-900:");
  for (const name of ["ink-850", "primary-850", "neutral-800", "sage-900", "blue-800"]) expect(css).not.toContain(`--color-${name}:`);
});

test("focus defaults follow neutral selections even without a focused palette list", async () => {
  for (const extra of ["", '@focused "blue";']) {
    const generator = await createGenerator(await roleConfig(`@neutral "slate"; ${extra}`));
    const { css } = await generator.generate("outline-color:focused-900@focus-visible");
    expect(css).toContain("--color-focused-900:var(--color-neutral-900)");
    expect(css).toContain("--color-neutral-900:var(--color-gray-900)");
    expect(css).toContain("--color-neutral-900:var(--color-slate-900)");
    expect(css).toContain("--color-slate-900:");
    expect(css).toContain("--color-gray-900:");
    expect(css).not.toContain("--color-sage-900:");
    expect(css).not.toContain("--color-neutral-150:");
    expect(css).not.toContain("--color-focused-150:");
  }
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

test("focused follows neutral by default and configured alternatives in on-demand focus styles", async () => {
  const generator = await createGenerator(await roleConfig('@focused "blue";'));
  const { css } = await generator.generate("outline-color:focused-900@focus-visible");
  expect(css).toContain("--color-focused-900:var(--color-neutral-900)");
  expect(css).toContain("--color-focused-900:var(--color-blue-900)");
  expect(css).toContain('[data-css-focused="blue"]');
  expect(css).toContain("--color-neutral-900:");
  expect(css).toContain("--color-gray-900:");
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
