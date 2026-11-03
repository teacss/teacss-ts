import { expect, test } from "bun:test";
import { diagnoseEntry, parseEntryList } from "./entry-lists";
import { parseEntry } from "./parseEntry";
import { resolveEntryConfig } from "./resolveEntryConfig";

test("preset lists preserve order, duplicates and literal module names", () => {
  expect(parseEntry("@presets \"standard, @scope/Name, ./My Preset.ts,standard\"; @presets 'official';").presets).toEqual(["standard", "@scope/Name", "./My Preset.ts", "standard", "official"]);
  expect(parseEntryList("'./a.ts, ../b.ts'")).toEqual(["./a.ts", "../b.ts"]);
});

test("malformed, nested and retired declarations produce recoverable diagnostics and build errors", async () => {
  expect(diagnoseEntry('@preset "standard";')).toEqual([{ start: 0, end: 19, message: '@preset: @preset was removed; use @presets "standard,icons,official";' }]);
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

test("six role directives union and sort, while malformed values fail", async () => {
  expect(parseEntry('@primary "red, blue,red"; @primary \'gold\'; @neutral "slate";').rolePalettes).toEqual({ primary: ["blue", "gold", "red"], neutral: ["slate"] });
  for (const value of ['""', '"red,"', '"Red"', '"red, blue" extra', "red", '"red" {}']) expect(diagnoseEntry(`@primary ${value};`).length).toBeGreaterThan(0);
  await expect(resolveEntryConfig('@primary "red";', import.meta.dir)).rejects.toThrow("Standard");
});

test("focused is bound once and no longer registers selectable palettes", async () => {
  const { createGenerator } = await import("@teacss/core");
  const entry = '@presets "standard,official"; @custom focused "blue";';
  expect(parseEntry(entry).rolePalettes).toBeUndefined();
  const { config, unknown } = await resolveEntryConfig(entry, import.meta.dir);
  expect(unknown).toEqual([]);
  const generator = await createGenerator(config);
  const { css } = await generator.generate("outline-color:focused-900@focus-visible");
  expect(css).toContain("--color-focused-900:var(--color-blue-900)");
  expect(css).not.toContain("data-css-focused");
});

test("entry overrides built-in palette values without registering custom candidate names", async () => {
  const { createGenerator } = await import("@teacss/core");
  const entry = '@presets "standard"; @primary "red"; @custom { --color-red-900: #123456; --color-surface: var(--color-primary-150); } @custom dark { --color-surface: var(--color-primary-200); }';
  const resolved = await resolveEntryConfig(entry, import.meta.dir);
  expect(resolved.unknown).toEqual([]);
  const generator = await createGenerator(resolved.config);
  const css = (await generator.generate("bg-color:$color-surface text-color:red-900")).css;
  expect(css).toContain("--color-primary-150:var(--color-red-150)");
  expect(css).toContain("--color-red-900:#123456");
  expect(css).toContain("--color-surface:var(--color-primary-200)");
  await expect(resolveEntryConfig(entry.replace("--color-red-900: #123456;", "--color-red-900: var(--color-surface);"), import.meta.dir)).rejects.toThrow("references role variable");
});

test("a final statement without its semicolon is reported like @presets", async () => {
  for (const css of ['@source "x"', '@shortcut a "p:4"', '@safelist "p:4"', '@teacss;\n@source "x" /* c */']) {
    const name = /@(?:source|shortcut|safelist)/.exec(css)![0];
    expect(diagnoseEntry(css).map(({ message }) => message)).toEqual([`${name}: expected a statement ending with a semicolon`]);
  }
  expect(diagnoseEntry('@source "x";\n@import "y.css";\n.a { @source "x" }')).toEqual([]);
  await expect(resolveEntryConfig('@source "x"', import.meta.dir)).rejects.toThrow("ending with a semicolon");
});

test("a final @import without its semicolon is valid CSS", () => {
  expect(diagnoseEntry("@import url(https://x.test/a.css)")).toEqual([]);
});

test("an imported file ending without its semicolon is reported at that file", async () => {
  const overrides = new Map([[`${import.meta.dir}/virtual.css`, '@shortcut a "p:4"']]);
  await expect(resolveEntryConfig('@import "./virtual.css";\n@shortcut b "m:2";\n@teacss;', import.meta.dir, undefined, overrides)).rejects.toThrow("@shortcut: expected a statement ending with a semicolon");
});

test("theme() in a @custom value is rejected, as nothing resolves it there", async () => {
  const css = `@custom { --spacing-x: theme('spacing.4'); --spacing-y: "theme('a')"; --spacing-z: mytheme(1) /* theme('b') */; }`;
  const diagnostics = diagnoseEntry(css);
  expect(diagnostics.map(({ start, end, message }) => [css.slice(start, end), message])).toEqual([["--spacing-x: theme('spacing.4')", "@custom: theme() cannot be resolved in a @custom value; write the value itself"]]);
  await expect(resolveEntryConfig(`${css}\n@teacss;`, import.meta.dir)).rejects.toThrow("theme() cannot be resolved");
});
