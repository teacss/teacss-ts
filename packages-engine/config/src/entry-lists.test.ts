import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { diagnoseEntry, parseEntryList, RADIUS_STEPS } from "./entry-lists";
import { expandEntryImports } from "./expandEntryImports";
import { parseEntry } from "./parseEntry";
import { resolveEntryConfig } from "./resolveEntryConfig";

test("preset lists preserve order, duplicates and literal module names", () => {
  expect(parseEntry("@presets \"standard, @scope/Name, ./My Preset.ts,standard\"; @presets 'official';").presets).toEqual(["standard", "@scope/Name", "./My Preset.ts", "standard", "official"]);
  expect(parseEntryList("'./a.ts, ../b.ts'")).toEqual(["./a.ts", "../b.ts"]);
});

test("malformed and nested declarations produce recoverable diagnostics and build errors", async () => {
  // @preset is not a directive; it is ignored like any unknown at-rule.
  expect(diagnoseEntry('@preset "standard";')).toEqual([]);
  for (const css of [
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

test("@radius takes one unquoted step, medium by default and the last one written", () => {
  expect(parseEntry("").radius).toBe("medium");
  for (const step of RADIUS_STEPS) {
    expect(parseEntry(`@radius ${step};`).radius).toBe(step);
    expect(diagnoseEntry(`@radius ${step};`)).toEqual([]);
  }
  expect(parseEntry("@radius small; @radius large;").radius).toBe("large");
  expect(parseEntry('@radius "small";').radius).toBe("medium");
  expect(parseEntry(".a { @radius small; }").radius).toBe("medium");
  expect(parseEntry("@radius small {}").radius).toBe("medium");
});

test("a final @radius without its semicolon ends at the end of the file, as in teacss-rs", () => {
  expect(diagnoseEntry("@teacss;\n@radius large")).toEqual([]);
  expect(parseEntry("@radius /* corners */ large").radius).toBe("large");
  expect(diagnoseEntry("@radius small; @radius large").map(({ message }) => message)).toEqual(["@radius: write @radius none, small, medium or large once in the entry and its imports"]);
});

test("invalid, nested and repeated @radius directives are reported", async () => {
  const step = "@radius: expected one of none, small, medium or large, unquoted, ending with a semicolon";
  for (const css of ["@radius full;", '@radius "small";', "@radius small large;", "@radius small {}", "@radius;", "@radius small ("]) {
    expect(diagnoseEntry(css).map(({ message }) => message)).toEqual([step]);
    await expect(resolveEntryConfig(`@presets "standard"; ${css}`, import.meta.dir)).rejects.toThrow(step);
  }
  expect(diagnoseEntry(".a { @radius small; }").map(({ message }) => message)).toEqual(["@radius: configuration directives must be top-level; write @radius none, small, medium or large once, at the top level of the entry"]);
  const repeated = diagnoseEntry("@radius small;\n@radius small;\n@radius large;");
  expect(repeated.map(({ message }) => message)).toEqual(Array(2).fill("@radius: write @radius none, small, medium or large once in the entry and its imports"));
  expect(repeated.map(({ start }) => start)).toEqual([15, 30]);
});

test("a Less @radius variable stays a variable", () => {
  const less = "@radius: 4px;\n.a { border-radius: @radius; }";
  expect(diagnoseEntry(less, "less")).toEqual([]);
  expect(expandEntryImports(less, import.meta.dir, "theme.less").hasRadius).toBe(false);
});

test("@radius chooses the Standard radius scale; @custom still wins", async () => {
  const { createGenerator } = await import("@teacss/core");
  const tokens = "rd:1x rd:3x rd:9x";
  const scale = async (entry: string) => {
    const { config } = await resolveEntryConfig(entry, import.meta.dir);
    const { css } = await (await createGenerator(config)).generate(tokens);
    return Object.fromEntries([...css.matchAll(/--radius-(\dx):([^;]+);/g)].map(([, key, value]) => [key, value]));
  };
  expect(await scale('@presets "standard";')).toEqual({ "1x": "0.1875rem", "3x": "0.375rem", "9x": "3rem" });
  expect(await scale('@presets "standard"; @radius medium;')).toEqual({ "1x": "0.1875rem", "3x": "0.375rem", "9x": "3rem" });
  expect(await scale('@presets "standard"; @radius none;')).toEqual({ "1x": "0rem", "3x": "0rem", "9x": "0rem" });
  expect(await scale('@presets "standard"; @radius small;')).toEqual({ "1x": "0.09375rem", "3x": "0.1875rem", "9x": "1.5rem" });
  expect(await scale('@presets "standard,official"; @radius large;')).toEqual({ "1x": "0.28125rem", "3x": "0.5625rem", "9x": "4.5rem" });
  for (const step of ["none", "small", "medium", "large"]) expect((await scale(`@presets "standard"; @radius ${step}; @custom { --radius-3x: 10px; }`))["3x"]).toBe("10px");
});

test("@radius requires an explicitly enabled Standard preset", async () => {
  for (const entry of ["@radius medium;", '@presets "official"; @radius small;']) {
    await expect(resolveEntryConfig(entry, import.meta.dir)).rejects.toThrow("The @radius directive requires an explicitly enabled Standard preset");
  }
});

test("a Standard nested in a local preset still takes the @radius step", async () => {
  const { createGenerator } = await import("@teacss/core");
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, "teacss-radius-nested-"));
  try {
    writeFileSync(join(dir, "wrap.mjs"), 'import { presetStandard } from "@teacss/preset-standard";\nexport default { name: "wrap", presets: [presetStandard()] };\n');
    const { config } = await resolveEntryConfig('@presets "./wrap.mjs"; @radius small;', dir);
    const { css } = await (await createGenerator(config)).generate("rd:3x");
    expect(css).toContain("--radius-3x:0.1875rem;");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
