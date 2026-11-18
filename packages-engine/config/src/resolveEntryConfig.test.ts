import { describe, expect, spyOn, test } from "bun:test";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { consola } from "consola";
import { EntryConfigError } from "./entry-lists";
import { resolveEntryConfig } from "./resolveEntryConfig";

const here = import.meta.dir;
const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });

const ENTRY = `
@presets "standard";
@source "./src/**/*.{ts,tsx}";
@source "!./src/**/*.stories.tsx";
@custom {
  --color-brand-500: #0f766e;
  --totally-random: 1;
}
@recipe btn { @apply d:inline-flex p:4; }
@teacss;
`;

describe("resolveEntryConfig", () => {
  test("entry → UserConfig (presets, content, theme) + diagnostics", async () => {
    const { config, unknown, hasTeacss } = await resolveEntryConfig(ENTRY, here);

    expect(config.presets?.length).toBe(1);
    expect(config.content?.filesystem).toEqual(["./src/**/*.{ts,tsx}", "!./src/**/*.stories.tsx"]);
    expect((config.theme as any).colors.brand["500"]).toBe("#0f766e"); // @custom registered
    expect(config.shortcuts).toBeUndefined();
    expect(unknown).toEqual(["--totally-random"]); // unregistered var surfaced
    expect(hasTeacss).toBe(true);
  });

  test("an invalid @custom mode name fails rather than registering an accidental mode", async () => {
    for (const prelude of ["theme ocean", "foo bar", "Dark", '"dark"']) {
      await expect(resolveEntryConfig(`@presets "standard"; @custom ${prelude} { --color-brand-500: red; }`, here)).rejects.toThrow("@custom: expected one lowercase kebab-case mode name before the block, as in @custom dark { }");
    }
    const theme = await resolveEntryConfig('@presets "standard"; @custom theme { --color-brand-500: red; }', here);
    expect((theme.config.theme as { modes?: Record<string, unknown> } | undefined)?.modes).toHaveProperty("theme");
    // A nested block is ignored whatever its name.
    await expect(resolveEntryConfig('@presets "standard"; @media print { @custom Foo bar { --color-brand-500: red; } }', here)).resolves.toBeDefined();
    const result = await resolveEntryConfig(ENTRY, here);
    expect(result.config.autocomplete).toBeUndefined();
    expect(Object.hasOwn(result, "undeclared")).toBe(false);
  });

  test("the resolved config drives a generator: bg-color:brand-500 resolves to the registered var", async () => {
    const { createGenerator } = await import("@teacss/core");
    const { config } = await resolveEntryConfig(ENTRY, here);
    const gen = await createGenerator(config);
    const css = (await gen.generate("bg-color:brand-500", { preflights: false, minify: true })).css;
    expect(css).toContain("var(--color-brand-500)");
  });

  test("the resolved config supports an @custom inset-shadow theme value", async () => {
    const { createGenerator } = await import("@teacss/core");
    const { config } = await resolveEntryConfig(
      `
@presets "standard";
@custom { --inset-shadow-soft: inset 0 2px 4px #0003; }
@teacss;
`,
      here,
    );
    const gen = await createGenerator(config);
    const result = await gen.generate("inset-shadow:soft", { preflights: false, minify: true });

    expect(result.getLayer("utilities")).toEqual(".inset-shadow\\:soft{--T-inset-shadow:inset 0 2px 4px var(--T-inset-shadow-color, #0003);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);}");
  });

  test("@shortcut registers a scoped-fragment shortcut that composes under conditions", async () => {
    const { createGenerator } = await import("@teacss/core");
    const { config } = await resolveEntryConfig(
      `
@presets "standard";
@shortcut popup-surface "p:1 bg-color:gray-200@hover";
@teacss;
`,
      here,
    );

    expect(config.shortcuts).toEqual({ "popup-surface": "p:1 bg-color:gray-200@hover" });

    const gen = await createGenerator(config);
    const css = String((await gen.generate(["popup-surface@[&::picker(select)]"], { preflights: false, minify: true })).css);
    expect(css).toContain("::picker(select){padding:calc(var(--spacing) * 1);}");
    expect(css).toContain(":hover::picker(select){background-color:var(--color-gray-200);}");
  });

  test("later @shortcut declarations of the same name win", async () => {
    const { config } = await resolveEntryConfig(`@shortcut a "p:1";\n@shortcut a "p:2";\n@teacss;`, here);
    expect(config.shortcuts).toEqual({ a: "p:2" });
  });

  test("@safelist splits quoted token lists and expands group syntax", async () => {
    const { config } = await resolveEntryConfig(
      `
@presets "standard";
@safelist "bg-color:red-500 p:4@hover";
@safelist "{m:2;text-color:white}@md";
@teacss;
`,
      here,
    );
    expect(config.safelist).toEqual(["bg-color:red-500", "p:4@hover", "m:2@md", "text-color:white@md"]);
  });

  test("@safelist entries starting with -- keep theme variables without generating rules", async () => {
    const { createGenerator } = await import("@teacss/core");
    const { config } = await resolveEntryConfig(
      `
@presets "standard";
@safelist "--color-office-* --color-red-900 p:4";
@custom { --color-office-500: #0f766e; --color-office-900: #134e4a; }
@teacss;
`,
      here,
    );
    expect(config.safelist).toEqual(["--color-office-*", "--color-red-900", "p:4"]);

    const gen = await createGenerator(config);
    const result = await gen.generate("", { minify: true });

    expect([...result.matched]).toEqual(["p:4"]);
    for (const variable of ["--color-office-500", "--color-office-900", "--color-red-900"]) expect(result.css).toContain(`${variable}:`);
    expect(result.css).not.toContain("--color-red-800:");
  });

  test("@safelist collapses duplicate tokens across directives", async () => {
    const { config } = await resolveEntryConfig(`@safelist "p:1 p:1";\n@safelist "p:1 m:2";\n@teacss;`, here);
    expect(config.safelist).toEqual(["p:1", "m:2"]);
  });

  test("an entry without @safelist leaves the safelist undeclared", async () => {
    const { config } = await resolveEntryConfig(`@presets "standard";\n@teacss;`, here);
    expect(config.safelist).toEqual(undefined);
  });

  test("safelisted tokens generate CSS without appearing in any scanned content", async () => {
    const { createGenerator } = await import("@teacss/core");
    const { config } = await resolveEntryConfig(
      `
@presets "standard";
@safelist "{bg-color:brand-500;p:4}@hover";
@custom { --color-brand-500: #0f766e; }
@teacss;
`,
      here,
    );
    const gen = await createGenerator(config);
    const result = await gen.generate("", { preflights: false, minify: true });

    expect(result.matched.has("bg-color:brand-500@hover")).toBe(true);
    expect(result.matched.has("p:4@hover")).toBe(true);
    expect(result.css).toContain("var(--color-brand-500)");
  });

  test("an entry without @source leaves content undeclared so default-glob discovery applies", async () => {
    const { config } = await resolveEntryConfig(`@presets "standard";\n@teacss;`, here);
    expect(config.content).toEqual(undefined);
  });

  test("no @presets → no implicit default; resolves to zero presets", async () => {
    const { config } = await resolveEntryConfig("@teacss;", here);
    expect(config.presets?.length ?? 0).toBe(0);
    const { createGenerator } = await import("@teacss/core");
    const gen = await createGenerator(config);
    expect((await gen.generate("flex", { preflights: false })).matched.size).toBe(0);
  });

  test("@shortcut declarations in @source-matched .css files register", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-shortcuts-"));
    try {
      mkdirSync(join(directory, "src"));
      writeFileSync(join(directory, "src", "card.css"), `@shortcut card-surface "p:2 rd:2x";\n.card { color: red; }\n`);
      const { config, sources } = await resolveEntryConfig(`@source "./src/**/*.css";\n@teacss;`, directory);

      expect(config.shortcuts).toEqual({ "card-surface": "p:2 rd:2x" });
      expect(sources).toContain(join(directory, "src", "card.css"));
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("the entry and its @imports win @shortcut name conflicts over @source-matched files", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-shortcuts-"));
    try {
      mkdirSync(join(directory, "src"));
      writeFileSync(join(directory, "src", "a.css"), `@shortcut card "p:1";\n@shortcut chip "m:1";\n`);
      writeFileSync(join(directory, "src", "b.css"), `@shortcut chip "m:2";\n`);
      const { config } = await resolveEntryConfig(`@source "./src/**/*.css";\n@shortcut card "p:9";\n@teacss;`, directory);

      // Entry beats matched files; among matched files the later path wins.
      expect(config.shortcuts).toEqual({ card: "p:9", chip: "m:2" });
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("@safelist declarations in @source-matched .css files register and accumulate", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-shortcuts-"));
    try {
      mkdirSync(join(directory, "src"));
      writeFileSync(join(directory, "src", "card.css"), `@safelist "bg-color:red-500 {p:4;m:2}@hover";\n`);
      const { config } = await resolveEntryConfig(`@source "./src/**/*.css";\n@safelist "p:4@hover m:9";\n@teacss;`, directory);

      // Matched files resolve before the entry's own tokens; duplicates collapse.
      expect(config.safelist).toEqual(["bg-color:red-500", "p:4@hover", "m:2@hover", "m:9"]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("reports unreadable @source CSS instead of returning incomplete directives", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-unreadable-"));
    const source = join(directory, "blocked.css");
    writeFileSync(source, `@safelist "p:4";\n`);
    chmodSync(source, 0);

    try {
      await expect(resolveEntryConfig(`@source "./blocked.css";\n@teacss;`, directory)).rejects.toThrow();
    } finally {
      chmodSync(source, 0o600);
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("a Sass entry's // comments and a Stylus entry's line breaks keep its directives", async () => {
    const scss = await resolveEntryConfig('// presets\n@presets "standard";\n// shortcuts\n@shortcut btn "p:4";\n@teacss;', here, join(here, "entry.scss"));
    expect(scss.config.presets?.length).toBe(1);
    expect(scss.config.shortcuts).toEqual({ btn: "p:4" });
    expect(scss.hasTeacss).toBe(true);
    const styl = await resolveEntryConfig('$gap = 4px\n@presets "standard";\nbrand = #f00\n@shortcut btn "p:4";\n@teacss;', here, join(here, "entry.styl"));
    expect(styl.config.presets?.length).toBe(1);
    expect(styl.config.shortcuts).toEqual({ btn: "p:4" });
  });

  test("a @custom block in an indented entry is read with the entry's dialect", async () => {
    const brand = async (css: string) => ((await resolveEntryConfig(css, here, join(here, "index.styl"))).config.theme as any)?.colors?.brand?.["500"];
    expect(await brand('@presets "standard";\n$gap = 4px\n@custom {\n  --color-brand-500: #0f766e;\n}\n@teacss;\n')).toBe("#0f766e");
    expect(await brand('@presets "standard"\n@custom {\n  --color-brand-500: #0f766e;\n}\n@teacss\n')).toBe("#0f766e");
  });

  test("an indented @custom alias without a semicolon registers, inline or imported", async () => {
    mkdirSync(join(here, ".tmp"), { recursive: true });
    const directory = mkdtempSync(join(here, ".tmp", "indented-alias-"));
    try {
      for (const file of ["index.styl", "index.sass"]) {
        const { config } = await resolveEntryConfig('@presets "standard"\n@custom brand "teal"\n@teacss\n', directory, join(directory, file));
        expect((config.theme as any).colors.brand["500"]).toBe("var(--color-teal-500)");
      }
      writeFileSync(join(directory, "child.styl"), '@custom brand "teal"\n');
      await expect(resolveEntryConfig('@presets "standard";\n@import "./child.styl";\n@custom accent "brand";\n@teacss;\n', directory, join(directory, "index.css"))).rejects.toThrow("brand is an alias and cannot be a target");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("a statement after an import whose last statement has no semicolon is still read", async () => {
    mkdirSync(join(here, ".tmp"), { recursive: true });
    const directory = mkdtempSync(join(here, ".tmp", "open-import-"));
    try {
      writeFileSync(join(directory, "rules.sass"), ".card\n  color: red\n");
      writeFileSync(join(directory, "mixed.styl"), '@source "./from-child";\n.card\n  color red\n');
      writeFileSync(join(directory, "_tokens.scss"), "$gap: 4px\n");
      const read = (css: string, file: string) => resolveEntryConfig(css, directory, join(directory, file));
      expect((await read('@presets "standard";\n@import "./rules.sass";\n@source "./after-import";\n@teacss;\n', "index.scss")).config.content?.filesystem).toEqual(["./after-import"]);
      expect((await read('@presets "standard";\n@import "./rules.sass";\n@shortcut btn "p:4";\n@teacss;\n', "index.css")).config.shortcuts).toEqual({ btn: "p:4" });
      expect((await read('@presets "standard";\n@import "./mixed.styl";\n@source "./after-import";\n@teacss;\n', "index.css")).config.content?.filesystem).toEqual(["./from-child", "./after-import"]);
      expect((await read('@presets "standard";\n@import "./_tokens.scss";\n@source "./after-import";\n@teacss;\n', "index.scss")).config.content?.filesystem).toEqual(["./after-import"]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("an import in another dialect reads as it does on its own", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-mixed-dialect-"));
    try {
      writeFileSync(join(directory, "tokens.sass"), '$brand: #123\n@custom brand "teal";\n');
      const entry = (css: string) => resolveEntryConfig(css, directory, join(directory, "index.scss"));
      await expect(entry('@import "./tokens.sass";\n@custom accent "nonesuch";\n@teacss;')).rejects.toThrow("nonesuch");
      const inline = await resolveEntryConfig('$brand: #123;\n@custom brand "teal";\n@teacss;', directory, join(directory, "inline.scss")).catch((error: Error) => error.message);
      expect(await entry('@import "./tokens.sass";\n@teacss;').catch((error: Error) => error.message)).toBe(inline);
      writeFileSync(join(directory, "shortcuts.scss"), '@shortcut btn\n  "p:4";\n');
      const sass = await resolveEntryConfig('$gap: 4px\n@import "./shortcuts.scss"\n@teacss', directory, join(directory, "index.sass"));
      expect(sass.config.shortcuts).toEqual({ btn: "p:4" });
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("an @source naming a directory scans every file under it, as teacss-rs does", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-directory-"));
    const warn = spyOn(consola, "warn").mockImplementation(ignoreLog);
    try {
      mkdirSync(join(directory, "styles", "deep"), { recursive: true });
      writeFileSync(join(directory, "styles", "card.css"), `@shortcut card "p:4";\n`);
      writeFileSync(join(directory, "styles", "deep", "chip.css"), `@shortcut chip "m:2";\n`);
      for (const pattern of ["./styles", "./styles/"]) {
        const { config } = await resolveEntryConfig(`@source "${pattern}";\n@teacss;`, directory);
        expect(config.shortcuts).toEqual({ card: "p:4", chip: "m:2" });
      }
      const { config } = await resolveEntryConfig(`@source "./styles";\n@source "!./styles/deep";\n@teacss;`, directory);
      expect(config.shortcuts).toEqual({ card: "p:4" });
      expect(warn.mock.calls).toEqual([]);
    } finally {
      warn.mockRestore();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("file, glob, missing and looping @source paths neither warn nor throw", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-directory-"));
    const warn = spyOn(consola, "warn").mockImplementation(ignoreLog);
    try {
      mkdirSync(join(directory, "styles"));
      writeFileSync(join(directory, "styles", "card.css"), `@shortcut card "p:4";\n`);
      writeFileSync(join(directory, "chip.css"), `@shortcut chip "m:2";\n`);
      symlinkSync("loop", join(directory, "loop"));
      const { config } = await resolveEntryConfig(`@source "./styles/**";\n@source "./chip.css";\n@source "./missing";\n@source "./loop";\n@teacss;`, directory);

      expect(config.shortcuts).toEqual({ card: "p:4", chip: "m:2" });
      expect(warn.mock.calls).toEqual([]);
    } finally {
      warn.mockRestore();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("an @source walks a node_modules it spells but none below its base, and never .git or a dot entry, as teacss-rs does", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-skipped-"));
    const base = join(directory, "project");
    const declare = (file: string, name: string) => {
      mkdirSync(dirname(join(directory, file)), { recursive: true });
      writeFileSync(join(directory, file), `@shortcut ${name} "p:4";\n`);
    };
    try {
      declare("project/src/card.css", "card");
      declare("project/node_modules/pkg/a.css", "pkg");
      declare("project/node_modules/pkg/node_modules/inner/a.css", "inner");
      declare("project/src/node_modules/dep/a.css", "dep");
      declare("project/.git/a.css", "git");
      declare("project/.hidden/a.css", "hidden");
      declare("project/src/.dot.css", "dot");
      declare("shared/chip.css", "chip");
      declare("shared/node_modules/dep/a.css", "shareddep");
      declare("shared/.cache/a.css", "sharedcache");
      for (const [pattern, shortcuts] of [
        ["./**/*.css", { card: "p:4" }],
        [".", { card: "p:4" }],
        ["./", { card: "p:4" }],
        ["../shared/**/*.css", { chip: "p:4" }],
        ["./src/**/.*.css", undefined],
        ["./node_modules/pkg/*.css", { pkg: "p:4" }],
        ["./node_modules/pkg/**/*.css", { pkg: "p:4" }],
        ["./node_modules", { pkg: "p:4" }],
        ["./src/node_modules/dep/a.css", { dep: "p:4" }],
        ["./.git/*.css", undefined],
        ["./.hidden", undefined],
        ["./src/.dot.css", undefined],
        ["../shared/.cache/*.css", undefined],
      ] as const) {
        const { config } = await resolveEntryConfig(`@source "${pattern}";\n@teacss;`, base);
        expect({ pattern, shortcuts: config.shortcuts }).toEqual({ pattern, shortcuts });
      }
      const { config } = await resolveEntryConfig(`@source "./**/*.css";\n@source "./node_modules/pkg/**/*.css";\n@teacss;`, base);
      expect(config.shortcuts).toEqual({ card: "p:4", pkg: "p:4" });
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test.skipIf(process.getuid?.() === 0)("an @source never lists a directory it skips, while an unreadable one it walks still fails", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-skipped-unreadable-"));
    const skipped = join(directory, "node_modules", "locked");
    const walked = join(directory, "src", "locked");
    mkdirSync(skipped, { recursive: true });
    mkdirSync(walked, { recursive: true });
    writeFileSync(join(directory, "src", "card.css"), `@shortcut card "p:4";\n`);
    chmodSync(skipped, 0);
    try {
      const { config } = await resolveEntryConfig(`@source "./**/*.css";\n@teacss;`, directory);
      expect(config.shortcuts).toEqual({ card: "p:4" });
      chmodSync(walked, 0);
      await expect(resolveEntryConfig(`@source "./**/*.css";\n@teacss;`, directory)).rejects.toMatchObject({ code: "EACCES" });
    } finally {
      chmodSync(skipped, 0o700);
      chmodSync(walked, 0o700);
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("an @source that is not a glob fails the load, as teacss-rs does", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-glob-"));
    try {
      mkdirSync(join(directory, "src"));
      writeFileSync(join(directory, "src", "a.ts"), 'export const a = "p:4";');
      const entry = join(directory, "index.css");
      const unclosedGroup = "unclosed alternate group; missing '}' (maybe escape '{' with '[{]'?)";
      const unopenedGroup = "unopened alternate group; missing '{' (maybe escape '}' with '[}]'?)";
      const unclosedClass = "unclosed character class; missing ']'";
      for (const [source, reason] of [
        ["./src/{a,b.ts", unclosedGroup],
        ["!./src/[a.ts", unclosedClass],
        ["./src/a}.ts", unopenedGroup],
        ["./src/a,b}.ts", unopenedGroup],
        ["./src/[!]", unclosedClass],
        ["./src/[z-a].ts", "invalid character range"],
      ]) {
        const error = await resolveEntryConfig(`@teacss; @source "./src/**/*.ts"; @source "${source}"; @source "./src/{b";`, directory, entry).catch((cause) => cause);
        expect(error).toBeInstanceOf(EntryConfigError);
        expect(error.diagnostics).toEqual([{ file: entry, start: 0, end: 0, message: `@source "${source}" is not a glob: ${reason}` }]);
      }
      // Parentheses and a `]` outside a class are literal characters, as in a Next.js catch-all route.
      const literal = ["./app/[[...slug]]/page.tsx", "./src/(a.ts", "./src/a].ts", "./src/smile:).ts", "./src/a**", "./src/{a,{b,c}}.ts"];
      const loaded = await resolveEntryConfig(`@teacss; ${literal.map((source) => `@source "${source}";`).join(" ")}`, directory, entry);
      expect(loaded.config.content?.filesystem).toEqual(literal);
      const { config } = await resolveEntryConfig('@teacss; @source "./src/**/*.{ts,tsx}"; @source "!./src/[ab].ts"; @source "./src/\\{a.ts";', directory, entry);
      expect(config.content?.filesystem).toEqual(["./src/**/*.{ts,tsx}", "./src/\\{a.ts", "!./src/[ab].ts"]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("@source excludes and non-.css matches register no @shortcut or @safelist", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-shortcuts-"));
    try {
      mkdirSync(join(directory, "src"));
      writeFileSync(join(directory, "src", "legacy.css"), `@shortcut legacy "p:1";\n@safelist "m:9";\n`);
      writeFileSync(join(directory, "src", "page.html"), `<style>@shortcut markup "p:1";</style>`);
      const { config, sources } = await resolveEntryConfig(`@source "./src/**/*";\n@source "!./src/legacy.css";\n@teacss;`, directory);

      expect(config.shortcuts).toEqual(undefined);
      expect(config.safelist).toEqual(undefined);
      expect(sources).toEqual([]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("a file both @import-ed and @source-matched registers once, at the import's position", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-source-shortcuts-"));
    try {
      writeFileSync(join(directory, "shared.css"), `@shortcut card "p:1";\n`);
      const { config, sources } = await resolveEntryConfig(`@import "./shared.css";\n@shortcut card "p:9";\n@source "./*.css";\n@teacss;`, directory);

      expect(config.shortcuts).toEqual({ card: "p:9" });
      expect(sources).toEqual([join(directory, "shared.css")]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("a shortcut declared in an @source-matched file generates like an entry shortcut", async () => {
    const { createGenerator } = await import("@teacss/core");
    const base = join(here, "tmp");
    mkdirSync(base, { recursive: true });
    const directory = mkdtempSync(join(base, "teacss-source-shortcuts-"));
    try {
      writeFileSync(join(directory, "surface.css"), `@shortcut popup-surface "p:1 bg-color:gray-200@hover";\n`);
      // Keep the absolute glob below the preset-resolution base to bound filesystem traversal.
      const { config, sources } = await resolveEntryConfig(`@presets "standard";\n@source "${directory}/*.css";\n@teacss;`, here);
      const gen = await createGenerator(config);
      const css = String((await gen.generate(["popup-surface"], { preflights: false, minify: true })).css);

      expect(sources).toContain(join(directory, "surface.css"));
      expect(css).toContain(".popup-surface{padding:calc(var(--spacing) * 1);}");
      expect(css).toContain(".popup-surface:hover{background-color:var(--color-gray-200);}");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("runs preset theme and config hooks with and without @custom", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-config-hooks-"));
    const preset = join(directory, "preset.mjs");
    const events: string[] = [];
    (globalThis as any).__teacssConfigHookEvents = events;

    try {
      writeFileSync(
        preset,
        `export default {
  name: "config-hook-probe",
  extendTheme(theme) {
    globalThis.__teacssConfigHookEvents.push("extendTheme");
    return { ...theme, spacing: { base: "1rem" } };
  },
  configResolved() {
    globalThis.__teacssConfigHookEvents.push("configResolved");
  },
};\n`,
      );

      await resolveEntryConfig(`@presets "./preset.mjs"; @teacss;`, directory);
      const withCustom = await resolveEntryConfig(`@presets "./preset.mjs"; @custom { --spacing-card: 2rem; } @teacss;`, directory);

      expect(events).toEqual(["extendTheme", "configResolved", "extendTheme", "configResolved"]);
      expect((withCustom.config.theme as any).spacing.card).toEqual("2rem");
    } finally {
      delete (globalThis as any).__teacssConfigHookEvents;
      rmSync(directory, { recursive: true, force: true });
    }
  });
});

test("external absolute and imported relative sources retain dependencies, precedence and unsaved text", async () => {
  const external = mkdtempSync(join(tmpdir(), "teacss-config-external-"));
  const imported = join(external, "imported.css");
  const tokens = join(external, "tokens", "a.css");
  const empty = join(external, "tokens", "b.css");
  const excluded = join(external, "tokens", "skip.css");
  mkdirSync(join(external, "tokens"));
  writeFileSync(imported, '@source "./tokens/*.css"; @source "!./tokens/skip.css"; @shortcut card "p:2";');
  writeFileSync(tokens, '@shortcut card "p:1"; @safelist "m:1";');
  writeFileSync(empty, "/* watched even without directives */");
  writeFileSync(excluded, '@safelist "d:grid";');
  try {
    const entry = `@presets "standard"; @import "${imported}"; @source "${tokens}"; @shortcut card "p:4"; @safelist "card"; @teacss;`;
    const result = await resolveEntryConfig(entry, here, join(here, "external-test.css"), new Map([[tokens, '@shortcut card "p:3"; @safelist "m:2";']]));
    expect(result.config.shortcuts).toEqual({ card: "p:4" });
    expect(result.config.safelist).toEqual(["m:2", "card"]);
    expect(result.sources).toContain(imported);
    expect(result.sources.filter((file) => file === tokens)).toHaveLength(1);
    expect(result.sources).toContain(empty);
    expect(result.sources).not.toContain(excluded);
    const { createGenerator } = await import("@teacss/core");
    const css = (await (await createGenerator(result.config)).generate([], { preflights: false })).css;
    expect(css).toContain("padding:calc(var(--spacing) * 4)");
    expect(css).toContain("margin:calc(var(--spacing) * 2)");
    expect(css).not.toContain("display:grid");
  } finally {
    rmSync(external, { recursive: true, force: true });
  }
});

test("escaped source coordinates retain CSS, source dependencies and safelists", async () => {
  const { createGenerator } = await import("@teacss/core");
  const external = mkdtempSync(join(tmpdir(), "teacss-config-escaped-"));
  mkdirSync(join(here, "tmp"), { recursive: true });
  const local = mkdtempSync(join(here, "tmp", "source-escaped-"));
  try {
    for (const directory of [external, local]) {
      mkdirSync(join(directory, "src", "nested"), { recursive: true });
      const filename = join(directory, "src", "nested", "a.css");
      writeFileSync(filename, '@shortcut card "p:3"; @safelist "card m:2";');
      for (const escaped of ["src\\/nested/*.css", "src/nested/\\a.css"]) {
        const pattern = `${directory === external ? directory : relative(here, directory)}/${escaped}`;
        const result = await resolveEntryConfig(`@presets "standard"; @source "${pattern}"; @teacss;`, here);
        expect(result.sources, pattern).toContain(filename);
        expect(result.config.shortcuts).toEqual({ card: "p:3" });
        expect(result.config.safelist).toEqual(["card", "m:2"]);
        const css = (await (await createGenerator(result.config)).generate([], { preflights: false })).css;
        expect(css).toContain("padding:calc(var(--spacing) * 3)");
        expect(css).toContain("margin:calc(var(--spacing) * 2)");
      }
    }
  } finally {
    rmSync(external, { recursive: true, force: true });
    rmSync(local, { recursive: true, force: true });
  }
});

test("external source casing retains native shortcut, safelist and dependency matching", async () => {
  const { realpathSync, symlinkSync } = await import("node:fs");
  const { createGenerator } = await import("@teacss/core");
  const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-config-source-case-")));
  try {
    mkdirSync(join(fixture, "external"));
    writeFileSync(join(fixture, "external", "tokens.css"), '@shortcut card "p:3"; @safelist "card m:2";');
    symlinkSync("external", join(fixture, "alias"));
    for (const name of ["external", "EXTERNAL", "alias", "ALIAS"]) {
      const result = await resolveEntryConfig(`@presets "standard"; @source "${fixture}/${name}/*.css"; @teacss;`, here);
      const matched = name === "external" || name === "alias";
      expect(result.sources.includes(join(fixture, name, "tokens.css"))).toBe(matched);
      expect(result.config.shortcuts).toEqual(matched ? { card: "p:3" } : undefined);
      expect(result.config.safelist).toEqual(matched ? ["card", "m:2"] : undefined);
      const css = (await (await createGenerator(result.config)).generate([], { preflights: false })).css;
      expect(css.includes("padding:calc(var(--spacing) * 3)")).toBe(matched);
      expect(css.includes("margin:calc(var(--spacing) * 2)")).toBe(matched);
    }
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});
