import { expect, test } from "bun:test";
import { diagnoseEntry, parseEntryList } from "./entry-lists";
import { parseEntry } from "./parseEntry";
import { resolveEntryConfig } from "./resolveEntryConfig";

test("preset lists preserve order, duplicates and literal module names", () => {
  expect(parseEntry("@presets \"standard, @scope/Name, ./My Preset.ts,standard\"; @presets 'official';").presets).toEqual(["standard", "@scope/Name", "./My Preset.ts", "standard", "official"]);
  expect(parseEntryList("'./a.ts, ../b.ts'")).toEqual(["./a.ts", "../b.ts"]);
});

test("malformed, nested and retired declarations produce recoverable diagnostics and build errors", async () => {
  for (const css of [
    '@preset "standard";',
    '@presets "";',
    '@presets "standard,";',
    '@presets ",standard";',
    '@presets "standard,,official";',
    "@presets standard;",
    '@presets "standard" extra;',
    '@presets "standard"',
    '@presets "standard" {}',
    '@media all { @presets "standard"; }',
    '.x { @presets "standard"; }',
    String.raw`@presets "./a\,b.ts";`,
  ]) {
    expect(diagnoseEntry(css).length).toBeGreaterThan(0);
    await expect(resolveEntryConfig(css, process.cwd())).rejects.toThrow();
  }
  expect(diagnoseEntry('/* @preset "bad"; */ .x { content: \'@presets "bad"\'; } @supports selector(@presets "ignored") {}')).toEqual([]);
});

test("seven role directives union and sort, while malformed values fail", async () => {
  expect(parseEntry('@primary "red, blue,red"; @primary \'gold\'; @neutral "slate";').rolePalettes).toEqual({ primary: ["blue", "gold", "red"], neutral: ["slate"] });
  for (const value of ['""', '"red,"', '"Red"', '"red, blue" extra', "red", '"red" {}']) expect(diagnoseEntry(`@primary ${value};`).length).toBeGreaterThan(0);
  await expect(resolveEntryConfig('@primary "red";', import.meta.dir)).rejects.toThrow("Standard");
});

test("focused directives resolve and generate independent selectable palettes", async () => {
  const { createGenerator } = await import("@teacss/core");
  const entry = '@presets "standard,official"; @focused "gray,blue"; @focused "blue,red";';
  expect(parseEntry(entry).rolePalettes).toEqual({ focused: ["blue", "gray", "red"] });
  const { config, unknown } = await resolveEntryConfig(entry, import.meta.dir);
  expect(unknown).toEqual([]);
  const generator = await createGenerator(config);
  const { css } = await generator.generate("outline-color:focused-900@focus-visible");
  expect(css).toContain("outline-color:var(--color-focused-900)");
  expect(css).not.toContain("--color-focused:");
  for (const name of ["gray", "blue", "red"]) expect(css).toContain(`--color-focused-900:var(--color-${name}-900)`);
  await expect(resolveEntryConfig('@focused "blue";', import.meta.dir)).rejects.toThrow("Standard");
});

test("entry source validation includes custom physical and semantic colors declared after lists", async () => {
  const { createGenerator } = await import("@teacss/core");
  const steps = [100, 150, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950];
  const declarations = steps.map((step) => `--color-brand-${step}: #123456;`).join(" ");
  const entry = `@presets "standard"; @primary "brand"; @custom { ${declarations} --color-surface: var(--color-primary-150); } @custom dark { --color-surface: var(--color-primary-200); }`;
  const resolved = await resolveEntryConfig(entry, import.meta.dir);
  expect(resolved.unknown).toEqual([]);
  const generator = await createGenerator(resolved.config);
  const css = (await generator.generate("bg-color:$color-surface")).css;
  expect(css).toContain("--color-primary-150:var(--color-brand-150)");
  expect(css).toContain("--color-surface:var(--color-primary-200)");
  await expect(resolveEntryConfig(entry.replace("--color-brand-950: #123456;", ""), import.meta.dir)).rejects.toThrow("all 12 base steps");
  await expect(resolveEntryConfig(entry.replace("--color-brand-950: #123456;", "--color-brand-950: var(--color-surface);"), import.meta.dir)).rejects.toThrow("references role variable");
});
