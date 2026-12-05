import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EntryConfigError } from "./entry-lists";
import { expandEntryImports } from "./expandEntryImports";
import { parseEntry } from "./parseEntry";
import { resolveEntryConfig } from "./resolveEntryConfig";

const dirs: string[] = [];

// Repo-internal scratch (see .gitignore `**/.tmp/`) so workspace package
// specifiers like `@teacss/preset-standard` resolve from the fixture base.
function fixtureDir(prefix: string): string {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, prefix));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("resolveEntryConfig — @import following", () => {
  test("registers @shortcut declared in an imported file", async () => {
    const dir = fixtureDir("teacss-import-basic-");
    writeFileSync(join(dir, "shortcuts.css"), '@shortcut card-surface "p:4 rd:2x";\n');
    const { config, sources } = await resolveEntryConfig(`@import "./shortcuts.css";\n@teacss;`, dir);

    expect(config.shortcuts).toEqual({ "card-surface": "p:4 rd:2x" });
    expect(sources).toEqual([join(dir, "shortcuts.css")]);
  });

  test("honors import position: a later import overrides an earlier entry declaration and vice versa", async () => {
    const dir = fixtureDir("teacss-import-order-");
    writeFileSync(join(dir, "a.css"), '@shortcut btn "p:2";\n');

    const importLast = await resolveEntryConfig(`@shortcut btn "p:1";\n@import "./a.css";\n@teacss;`, dir);
    expect(importLast.config.shortcuts).toEqual({ btn: "p:2" });

    const importFirst = await resolveEntryConfig(`@import "./a.css";\n@shortcut btn "p:1";\n@teacss;`, dir);
    expect(importFirst.config.shortcuts).toEqual({ btn: "p:1" });
  });

  test("follows nested imports and records both files as sources", async () => {
    const dir = fixtureDir("teacss-import-nested-");
    writeFileSync(join(dir, "outer.css"), '@import "./inner.css";\n@shortcut outer-name "m:2";\n');
    writeFileSync(join(dir, "inner.css"), '@shortcut inner-name "p:1";\n');
    const { config, sources } = await resolveEntryConfig(`@import "./outer.css";\n@teacss;`, dir);

    expect(config.shortcuts).toEqual({ "inner-name": "p:1", "outer-name": "m:2" });
    expect(sources).toEqual([join(dir, "outer.css"), join(dir, "inner.css")]);
  });

  test("survives an import cycle and parses each file once", async () => {
    const dir = fixtureDir("teacss-import-cycle-");
    writeFileSync(join(dir, "a.css"), '@import "./b.css";\n@shortcut from-a "p:1";\n');
    writeFileSync(join(dir, "b.css"), '@import "./a.css";\n@shortcut from-b "m:2";\n');
    const { config, sources } = await resolveEntryConfig(`@import "./a.css";\n@teacss;`, dir);

    expect(config.shortcuts).toEqual({ "from-a": "p:1", "from-b": "m:2" });
    expect(sources).toEqual([join(dir, "a.css"), join(dir, "b.css")]);
  });

  test("does not parse the root entry again when an imported file points back to it", async () => {
    const dir = fixtureDir("teacss-import-root-cycle-");
    const entry = join(dir, "index.css");
    const entryCss = '@import "./child.css";\n@presets "./preset.mjs";\n@teacss;';
    writeFileSync(entry, entryCss);
    writeFileSync(join(dir, "child.css"), '@import "./index.css";\n');
    writeFileSync(join(dir, "preset.mjs"), 'export default { name: "root-cycle" };\n');

    const { config, sources } = await resolveEntryConfig(entryCss, dir, entry);

    expect(config.presets?.length).toEqual(1);
    expect(sources.includes(entry)).toEqual(false);
  });

  test("expands a duplicate import once", async () => {
    const dir = fixtureDir("teacss-import-dupe-");
    writeFileSync(join(dir, "a.css"), '@shortcut once "p:1";\n');
    const { config, sources } = await resolveEntryConfig(`@import "./a.css";\n@import "./a.css";\n@teacss;`, dir);

    expect(config.shortcuts).toEqual({ once: "p:1" });
    expect(sources).toEqual([join(dir, "a.css")]);
  });

  test("leaves missing files, URLs, protocol paths, and conditional imports native", async () => {
    const dir = fixtureDir("teacss-import-native-");
    writeFileSync(join(dir, "real.css"), '@shortcut real-name "p:1";\n');
    const { config, sources } = await resolveEntryConfig(['@import "./missing.css";', '@import "https://example.com/remote.css";', "@import url(//cdn.example.com/x.css);", '@import "./real.css" screen and (min-width: 640px);', '@import "./real.css" layer(base);', "@teacss;"].join("\n"), dir);

    expect(config.shortcuts).toEqual(undefined);
    // A followable import that names no file still counts: a watcher reloads when it appears.
    expect(sources).toEqual([join(dir, "missing.css")]);
  });

  test("follows an unquoted url() whose path holds a comment opener", async () => {
    const dir = fixtureDir("teacss-import-url-comment-");
    mkdirSync(join(dir, "a"));
    writeFileSync(join(dir, "a", "*b.css"), '@shortcut via-star "p:1";\n');
    const { config, sources } = await resolveEntryConfig("@import url(./a/*b.css);\n@teacss;", dir);
    expect(config.shortcuts).toEqual({ "via-star": "p:1" });
    expect(sources).toEqual([join(dir, "a", "*b.css")]);
  });

  test("follows the url() form", async () => {
    const dir = fixtureDir("teacss-import-url-");
    writeFileSync(join(dir, "a.css"), '@shortcut via-url "p:1";\n');
    const { config } = await resolveEntryConfig(`@import url("./a.css");\n@import url(./a.css);\n@teacss;`, dir);

    expect(config.shortcuts).toEqual({ "via-url": "p:1" });
  });

  test("rebases @source globs declared in an imported subdirectory file", async () => {
    const dir = fixtureDir("teacss-import-rebase-");
    mkdirSync(join(dir, "styles"));
    writeFileSync(join(dir, "styles", "sources.css"), '@source "./content/**/*.html";\n@source "!./content/**/*.draft.html";\n');
    const { config } = await resolveEntryConfig(`@import "./styles/sources.css";\n@teacss;`, dir);

    expect(config.content?.filesystem).toEqual(["./styles/content/**/*.html", "!./styles/content/**/*.draft.html"]);
  });

  test("rebases a bare relative @source glob declared in an imported subdirectory file", async () => {
    const dir = fixtureDir("teacss-import-rebase-bare-");
    mkdirSync(join(dir, "styles"));
    // `content/**` addresses the same directory as `./content/**`; leaving it
    // alone resolved it against the entry instead of the importing file.
    writeFileSync(join(dir, "styles", "sources.css"), '@source "content/**/*.html";\n@source "!content/**/*.draft.html";\n@source " ./spaced/**/*.html";\n');
    const { config } = await resolveEntryConfig(`@import "./styles/sources.css";\n@teacss;`, dir);

    expect(config.content?.filesystem).toEqual(["./styles/content/**/*.html", "./styles/spaced/**/*.html", "!./styles/content/**/*.draft.html"]);
  });

  test("keeps a bare @presets specifier a package name", async () => {
    const dir = fixtureDir("teacss-import-preset-bare-");
    mkdirSync(join(dir, "styles"));
    writeFileSync(join(dir, "styles", "presets.css"), '@presets "standard";\n');
    const { config } = await resolveEntryConfig(`@import "./styles/presets.css";\n@teacss;`, dir);

    expect(config.presets?.length).toBe(1);
  });

  test("rebases a relative @presets specifier declared in an imported subdirectory file", async () => {
    const dir = fixtureDir("teacss-import-preset-");
    mkdirSync(join(dir, "styles"));
    writeFileSync(join(dir, "styles", "preset.mjs"), 'export default { name: "imported-local-preset" };\n');
    writeFileSync(join(dir, "styles", "presets.css"), '@presets "./preset.mjs";\n');
    const { config, sources } = await resolveEntryConfig(`@import "./styles/presets.css";\n@teacss;`, dir);

    expect(config.presets?.length).toBe(1);
    expect((config.presets![0] as { name: string }).name).toEqual("imported-local-preset");
    expect(sources).toContain(join(dir, "styles", "presets.css"));
  });

  test("registers @custom and @safelist from imported files", async () => {
    const dir = fixtureDir("teacss-import-custom-");
    writeFileSync(join(dir, "theme.css"), '@custom { --color-brand-500: #0f766e; }\n@safelist "p:8@hover";\n');
    const { config } = await resolveEntryConfig(`@presets "standard";\n@import "./theme.css";\n@teacss;`, dir);

    expect((config.theme as any).colors.brand["500"]).toBe("#0f766e");
    expect(config.safelist).toEqual(["p:8@hover"]);
  });

  test("a stray bare @teacss inside an imported file does not mark the entry insertion point", async () => {
    const dir = fixtureDir("teacss-import-strayteacss-");
    writeFileSync(join(dir, "stray.css"), "@teacss;\n");
    const { hasTeacss } = await resolveEntryConfig(`@import "./stray.css";\n.keep { color: red }`, dir);

    expect(hasTeacss).toBe(false);
  });

  test("imported shortcuts drive generation end-to-end", async () => {
    const { createGenerator } = await import("@teacss/core");
    const dir = fixtureDir("teacss-import-e2e-");
    writeFileSync(join(dir, "shortcuts.css"), '@shortcut card-surface "p:4 rd:2x";\n');
    const { config } = await resolveEntryConfig(`@presets "standard";\n@import "./shortcuts.css";\n@teacss;`, dir);
    const generator = await createGenerator(config);
    const result = await generator.generate("card-surface", { preflights: false, minify: true });

    expect(result.matched.has("card-surface")).toBe(true);
    expect(result.css).toContain("card-surface");
    expect(result.css).toContain("padding");
  });
});

test("imported preset lists rebase every literal module and preserve order", async () => {
  const dir = fixtureDir("teacss-preset-list-");
  mkdirSync(join(dir, "nested"));
  writeFileSync(join(dir, "nested", "My Preset.mjs"), 'export default {name:"one"};');
  writeFileSync(join(dir, "two.mjs"), 'export default {name:"two"};');
  writeFileSync(join(dir, "nested", "entry.css"), '@presets "./My Preset.mjs,../two.mjs,standard"; @primary "red";');
  const { config } = await resolveEntryConfig('@import "./nested/entry.css"; @primary "blue,red";', dir);
  expect(config.presets!.map((preset: any) => preset.name)).toEqual(["one", "two", "@teacss/preset-standard", "@teacss/config/role-palettes"]);
  const { createGenerator } = await import("@teacss/core");
  const generator = await createGenerator(config);
  const css = (await generator.generate("bg-color:primary-900")).css;
  expect(css).toContain("--color-primary-900:var(--color-blue-900)");
  expect(css).toContain("--color-primary-900:var(--color-red-900)");
  mkdirSync(join(dir, "comma,path"));
  writeFileSync(join(dir, "comma,path", "entry.css"), '@presets "./preset.mjs";');
  await expect(resolveEntryConfig('@import "./comma,path/entry.css";', dir)).rejects.toThrow("comma");
});

describe("resolveEntryConfig — unsaved source snapshots", () => {
  test("uses replaced entry, nested import, and scanned CSS text without changing disk", async () => {
    const dir = fixtureDir("teacss-import-snapshot-");
    const styles = join(dir, "styles");
    const content = join(dir, "content");
    mkdirSync(styles);
    mkdirSync(content);
    const entry = join(dir, "index.css");
    const outer = join(styles, "outer.css");
    const inner = join(styles, "inner.css");
    const scanned = join(content, "tokens.css");
    writeFileSync(entry, '@shortcut from-entry "p:1"; @teacss;');
    writeFileSync(outer, '@import "./inner.css"; @import "../index.css";');
    writeFileSync(inner, '@shortcut removed "m:1";');
    writeFileSync(scanned, '@shortcut from-source "m:1"; @safelist "p:1";');
    const entryCss = '@import "./styles/outer.css"; @shortcut from-entry "p:2"; @teacss;';
    const overrides = new Map([
      [inner, '@source "../content/*.css"; @shortcut from-import "p:3";'],
      [scanned, '@shortcut from-source "m:2"; @safelist "p:4";'],
    ]);
    const { config, sources } = await resolveEntryConfig(entryCss, dir, entry, overrides);
    expect(config.shortcuts).toEqual({ "from-source": "m:2", "from-import": "p:3", "from-entry": "p:2" });
    expect(config.safelist).toEqual(["p:4"]);
    expect(config.content?.filesystem).toEqual(["./content/*.css"]);
    expect(sources).toEqual([outer, inner, scanned]);
    expect(readFileSync(entry, "utf8")).toBe('@shortcut from-entry "p:1"; @teacss;');
    expect(readFileSync(inner, "utf8")).toBe('@shortcut removed "m:1";');
    expect(readFileSync(scanned, "utf8")).toBe('@shortcut from-source "m:1"; @safelist "p:1";');
  });

  test("empty source replacements delete imported and scanned declarations", async () => {
    const dir = fixtureDir("teacss-import-empty-snapshot-");
    const imported = join(dir, "imported.css");
    const scanned = join(dir, "scanned.css");
    writeFileSync(imported, '@shortcut imported "p:1";');
    writeFileSync(scanned, '@shortcut scanned "p:2"; @safelist "p:3";');
    const { config } = await resolveEntryConfig(
      '@import "./imported.css"; @source "./scanned.css"; @teacss;',
      dir,
      undefined,
      new Map([
        [imported, ""],
        [scanned, ""],
      ]),
    );
    expect(config.shortcuts).toBeUndefined();
    expect(config.safelist).toBeUndefined();
  });

  test("follows an uppercase @IMPORT", async () => {
    const dir = fixtureDir("teacss-import-case-");
    writeFileSync(join(dir, "shortcuts.css"), '@shortcut card "p:4";\n');
    const { config, sources } = await resolveEntryConfig(`@IMPORT "./shortcuts.css";\n@teacss;`, dir);
    expect(config.shortcuts).toEqual({ card: "p:4" });
    expect(sources).toEqual([join(dir, "shortcuts.css")]);
  });

  test("rebasing @source rewrites the string itself, literally", async () => {
    const dir = fixtureDir("teacss-import-rebase-");
    mkdirSync(join(dir, "a$&b"));
    writeFileSync(join(dir, "a$&b", "sources.css"), '@source /* "./c/**" */ "./c/**" /* "./c/**" */;\n');
    const { config } = await resolveEntryConfig(`@import "./a$&b/sources.css";\n@teacss;`, dir);
    expect(config.content?.filesystem).toEqual(["./a$&b/c/**"]);
  });

  test("an imported file with an unterminated final at-rule leaves the next directive to the parent", async () => {
    const dir = fixtureDir("teacss-import-eof-");
    writeFileSync(join(dir, "layers.css"), ".a { color: red }\n@layer base");
    const { config } = await resolveEntryConfig(`@import "./layers.css";\n@shortcut card "p:4";\n@teacss;`, dir);
    expect(config.shortcuts).toEqual({ card: "p:4" });
  });

  test("follows a final local @import without a semicolon, in the entry and in a child", async () => {
    const dir = fixtureDir("teacss-import-final-");
    writeFileSync(join(dir, "entry-last.css"), '@shortcut via-entry "p:1";\n');
    writeFileSync(join(dir, "child.css"), '@import "./child-last.css"');
    writeFileSync(join(dir, "child-last.css"), '@shortcut via-child "p:2";\n');
    const { config } = await resolveEntryConfig('@import "./child.css";\n@teacss;\n@import url(./entry-last.css) /* last */\n', dir);
    expect(config.shortcuts).toEqual({ "via-child": "p:2", "via-entry": "p:1" });
  });

  test("a final @import that cannot be followed stays as written", () => {
    const dir = fixtureDir("teacss-import-final-native-");
    for (const css of ["@teacss;\n@import url(https://x.test/a.css)", '@teacss;\n@import "https://x.test/a.css"', '@teacss;\n@import "./a.css', "@teacss;\n@import url(./a.css"]) {
      expect(expandEntryImports(css, dir).css).toBe(css);
    }
    expect(expandEntryImports('@teacss;\n@import "./later.css"', dir)).toMatchObject({ css: '@teacss;\n@import "./later.css"', missing: [join(dir, "later.css")] });
  });

  test("an imported file ending in a native @import without a semicolon leaves the parent's @teacss whole", async () => {
    const dir = fixtureDir("teacss-import-native-eof-");
    writeFileSync(join(dir, "remote.css"), "@import url(https://x.test/a.css)");
    const { hasTeacss } = await resolveEntryConfig(`@import "./remote.css";\n@teacss;`, dir);
    expect(hasTeacss).toBe(true);
  });
});

describe("expandEntryImports — @radius across files", () => {
  test("one @radius may sit in an imported file", async () => {
    const dir = fixtureDir("teacss-import-radius-");
    writeFileSync(join(dir, "theme.css"), "@radius small;\n");
    const expanded = expandEntryImports(`@presets "standard";\n@import "./theme.css";\n@teacss;`, dir);
    expect(expanded.hasRadius).toBe(true);
    expect(parseEntry(expanded.css).radius).toBe("small");
    expect(expandEntryImports("@teacss;", dir).hasRadius).toBe(false);
  });

  test("a second @radius in another file is reported where it is written", () => {
    const dir = fixtureDir("teacss-import-radius-repeat-");
    const child = join(dir, "theme.css");
    writeFileSync(child, "/* x */ @radius large;\n");
    let error: unknown;
    try {
      expandEntryImports(`@radius small;\n@import "./theme.css";\n@teacss;`, dir);
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(EntryConfigError);
    expect((error as EntryConfigError).diagnostics).toEqual([{ file: child, start: 8, end: 22, message: `@radius: write @radius none, small, medium or large once in the entry and its imports; ${child} sets it again` }]);
  });

  test("the entry's own later @radius is reported at the entry", async () => {
    const dir = fixtureDir("teacss-import-radius-entry-");
    writeFileSync(join(dir, "theme.css"), "@radius large;\n");
    await expect(resolveEntryConfig(`@presets "standard";\n@import "./theme.css";\n@radius small;\n@teacss;`, dir)).rejects.toThrow("@radius: write @radius none, small, medium or large once in the entry and its imports; the entry sets it again");
  });
});
