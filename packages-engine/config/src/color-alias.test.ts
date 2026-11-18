import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createGenerator, resolveConfig } from "@teacss/core";
import { COLOR_STEPS } from "./color-steps";
import { diagnoseEntry } from "./entry-lists";
import { parseEntry } from "./parseEntry";
import { resolveEntryConfig } from "./resolveEntryConfig";

const here = import.meta.dir;
const palette = (name: string, omit?: string) =>
  `@custom { ${COLOR_STEPS.filter((step) => step !== "000" && step !== omit)
    .map((step) => `--color-${name}-${step}: #123456;`)
    .join(" ")} }`;
const resolve = async (css: string) => (await resolveEntryConfig(`@presets "standard"; ${css}`, here)).config;

test("aliases expand 13 steps in source order, retaining comment-safe source ranges", () => {
  const css = '@custom { --color-office-300: red; } @custom /* dictionary */ office "indigo"; @custom { --color-office-900: blue; }';
  const blocks = parseEntry(css).custom;
  expect(blocks).toHaveLength(3);
  expect(blocks[1].declarations).toHaveLength(13);
  expect(blocks[1].declarations[0]).toEqual({ property: "--color-office-000", value: "var(--color-indigo-000, white)" });
  expect(blocks[1].declarations.at(-1)).toEqual({ property: "--color-office-950", value: "var(--color-indigo-950)" });
  const alias = blocks[1].alias!;
  expect(css.slice(alias.nameRange.start, alias.nameRange.end)).toBe("office");
  expect(css.slice(alias.familyRange.start, alias.familyRange.end)).toBe("indigo");
});

test("aliases emit actual utilities and target definitions with both mode values", async () => {
  const generator = await createGenerator(await resolve('@custom office "indigo";'));
  const { css, matched } = await generator.generate("bg-color:office-300 text-color:office-000 fill-color:office-900/50@hover stroke-color:office-900");
  expect(matched.size).toBe(4);
  expect(css).toContain("--color-office-300:var(--color-indigo-300)");
  expect(css).toContain("--color-office-000:var(--color-indigo-000, white)");
  expect(css).toContain("color:var(--color-office-000)");
  const theme = generator.config.theme as any;
  expect(css).toContain(`--color-indigo-300:${theme.colors.indigo["300"]}`);
  expect(css).toContain(`--color-indigo-300:${theme.modes.dark.colors.indigo["300"]}`);
  expect(css).not.toContain("--color-office-500:");
});

test("base source order and mode precedence are independent", async () => {
  const config = await resolve('@custom dark { --color-office-900: red; } @custom { --color-office-300: red; } @custom office "indigo"; @custom { --color-office-900: blue; } @custom dark { --color-office-300: green; }');
  const theme = config.theme as any;
  expect(theme.colors.office["300"]).toBe("var(--color-indigo-300)");
  expect(theme.colors.office["900"]).toBe("blue");
  expect(theme.modes.dark.colors.office).toEqual({ "900": "red", "300": "green" });
});

test("custom targets may come later and omit 000; complete earlier palettes reserve names", async () => {
  const config = await resolve(`@custom office "brand"; ${palette("brand")}`);
  expect((config.theme as any).colors.office["000"]).toBe("var(--color-brand-000, white)");
  await expect(resolve(`${palette("office")} @custom office "indigo";`)).rejects.toThrow("already");
  await expect(resolve(`@custom office "indigo"; ${palette("office")}`)).resolves.toBeDefined();
  await expect(resolve(`@custom office "brand"; ${palette("brand", "850")}`)).rejects.toThrow("12 steps");
  await expect(resolve('@custom constructor "indigo"; @custom theme "blue";')).resolves.toBeDefined();
});

test("syntax, identity and target errors reject at the offending statement", async () => {
  for (const css of ['@custom Office "indigo";', '@custom rent-900 "indigo";', '@custom office "indigo,blue";', '@custom office "indigo" extra;', '@custom dark office "sky";', '@custom office "indigo"']) {
    expect(diagnoseEntry(css)).toHaveLength(1);
    await expect(resolve(css)).rejects.toThrow("@custom");
  }
  for (const [css, message] of [
    ['@custom indigo "blue";', "already"],
    ['@custom office "missing";', "12 steps"],
    ['@custom office "indigo"; @custom office "blue";', "already"],
    ['@custom office "retail"; @custom retail "teal";', "alias"],
    ['@custom office "indigo"; @custom retail "office";', "alias"],
    ['@custom primary "focused";', "role"],
    ['@custom office "primary";', "role"],
  ])
    await expect(resolve(css)).rejects.toThrow(message);
  expect(diagnoseEntry('@custom theme "indigo";')).toEqual([]);
  expect(diagnoseEntry("@custom theme old {}")[0].message).toBe("@custom: expected one lowercase kebab-case mode name before the block, as in @custom dark { }");
  expect(diagnoseEntry("@custom theme {}")).toEqual([]);
});

test("role rebindings allow repeats and focused follows rebound primary; candidates overlay defaults", async () => {
  const config = await resolve('@custom success "red"; @custom success "green"; @success "jade"; @custom primary "blue"; @primary "lime"; @custom focused "primary";');
  const generator = await createGenerator(config);
  const { css } = await generator.generate("bg-color:success-900 outline-color:focused-900");
  expect(css).toContain("--color-success-900:var(--color-green-900)");
  expect(css).toContain("--color-success-900:var(--color-jade-900)");
  expect(css.indexOf('[data-css-success="jade"]')).toBeGreaterThan(css.indexOf("--color-success-900:var(--color-green-900)"));
  expect(css).toContain("--color-focused-900:var(--color-primary-900)");
  expect(css).not.toContain("data-css-focused");
  const clone = await resolveConfig(config);
  expect((clone as any)[Symbol.for("@teacss/config/color-aliases")]).toContain("focused");
  await expect(resolve('@custom office "indigo"; @primary "office";')).rejects.toThrow("built-in physical palette");
});

test("import aliases retain original offsets, unsaved text and source boundaries", async () => {
  mkdirSync(join(here, ".tmp"), { recursive: true });
  const dir = mkdtempSync(join(here, ".tmp/alias-"));
  const imported = join(dir, "dictionary.css");
  const root = join(dir, "index.css");
  const entry = '@presets "standard"; @import "./dictionary.css"; @source "./source.css";';
  try {
    writeFileSync(imported, '@source "./long-directory/**/*.tsx";\n@custom office "indigo";');
    writeFileSync(join(dir, "source.css"), '@custom source-only "teal";');
    const { config } = await resolveEntryConfig(entry, dir, root);
    expect((config.theme as any).colors.office["900"]).toBe("var(--color-indigo-900)");
    expect((config.theme as any).colors["source-only"]).toBeUndefined();
    const unsaved = '/* unsaved */\n@custom office "missing";';
    try {
      await resolveEntryConfig(entry, dir, root, new Map([[imported, unsaved]]));
      throw new Error("expected alias rejection");
    } catch (error) {
      const diagnostics = (error as any).diagnostics;
      expect(diagnostics).toHaveLength(1);
      expect(diagnostics[0].file).toBe(imported);
      expect(unsaved.slice(diagnostics[0].start, diagnostics[0].end)).toBe("missing");
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("an @focused list is an unknown at-rule, ignored without a diagnostic", async () => {
  expect(diagnoseEntry('@focused "lime";')).toEqual([]);
  await expect(resolve('@focused "lime";')).resolves.toBeDefined();
});

test("import depth limit retains alias identity and original error ranges", async () => {
  const files = new Map<string, string>();
  for (let index = 0; index <= 32; index++) files.set(join(here, `depth-${index}.css`), index === 32 ? '@custom office "missing";' : `@import "./depth-${index + 1}.css";`);
  try {
    await resolveEntryConfig('@presets "standard"; @import "./depth-0.css"; @custom retail "teal";', here, join(here, "depth-entry.css"), files);
    throw new Error("expected alias rejection");
  } catch (error) {
    const diagnostics = (error as any).diagnostics;
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0].file).toBe(join(here, "depth-32.css"));
    expect(diagnostics[0].message).toContain("missing");
  }
});
