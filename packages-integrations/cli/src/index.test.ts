import { expect, it, spyOn } from "bun:test";
import * as nativeFs from "node:fs";
import { chmodSync, existsSync, promises as fs, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { consola } from "consola";
import { captureLogs } from "../../../scripts/test-logs";
import { build } from "./index";

it("respects empty transformed sources and writes them only with rewrite enabled", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-empty-transform-"));
  const source = join(root, "page.html");
  const output = join(root, "tea.css");
  writeFileSync(source, "test:removed");
  writeFileSync(join(root, "index.css"), '@presets "./preset.mjs"; @teacss;');
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "empty-transform", rules: [["test:removed", { color: "red" }]], transformers: [{ name: "remove-source", transform(code) { code.remove(0, code.original.length); } }] };');
  try {
    await build({ cwd: root, patterns: ["page.html"], outFile: output, preflights: false });
    expect(readFileSync(source, "utf8")).toEqual("test:removed");
    expect(readFileSync(output, "utf8").includes(".removed")).toEqual(false);

    await build({ cwd: root, patterns: ["page.html"], outFile: output, preflights: false, rewrite: true });
    expect(readFileSync(source, "utf8")).toEqual("");
    expect(readFileSync(output, "utf8").includes(".removed")).toEqual(false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("starts source reads concurrently within a scan batch", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-read-"));
  const first = join(root, "first.html");
  const second = join(root, "second.html");
  const output = join(root, "tea.css");
  const sourceFiles = new Set([first, second]);
  const open = fs.open.bind(fs);
  let firstSourceRead: string | undefined;
  let overlappingRead = false;
  let markFirstStarted!: () => void;
  let releaseFirst!: () => void;
  const firstStarted = new Promise<void>((resolve) => {
    markFirstStarted = resolve;
  });
  const firstPaused = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });
  writeFileSync(first, '<div class="p:4"></div>\n');
  writeFileSync(second, '<div class="m:2"></div>\n');

  const mockOpen = async (...arguments_: Parameters<typeof fs.open>) => {
    const file = String(arguments_[0]);
    if (sourceFiles.has(file)) {
      if (firstSourceRead === undefined) {
        firstSourceRead = file;
        markFirstStarted();
        await firstPaused;
      } else if (file !== firstSourceRead) {
        overlappingRead = true;
      }
    }
    return await open(...arguments_);
  };
  const readSource = spyOn(fs, "open").mockImplementation(mockOpen as typeof fs.open);

  try {
    const pendingBuild = build({ cwd: root, patterns: ["*.html"], outFile: output, preset: "standard", preflights: false });
    await firstStarted;
    const startedTogether = overlappingRead;
    releaseFirst();
    await pendingBuild;

    expect(startedTogether).toEqual(true);
  } finally {
    readSource.mockRestore();
    releaseFirst();
    rmSync(root, { recursive: true, force: true });
  }
});

it("keeps CSS sources in scan order when reads overlap", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-read-order-"));
  const first = join(root, "first.css");
  const second = join(root, "second.css");
  const output = join(root, "tea.css");
  writeFileSync(first, ".first { color: red; }\n");
  writeFileSync(second, ".second { color: blue; }\n");

  try {
    await build({ cwd: root, patterns: ["first.css", "second.css"], outFile: output, preset: "standard", preflights: false });
    const css = readFileSync(output, "utf8");

    expect(css.indexOf(".first") < css.indexOf(".second")).toEqual(true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("merges CSS sources with parent files first, then by name, whatever order the walk finds them in", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-merge-order-"));
  const files = ["z.css", "reset.css", "b/2.css", "b/sub/0.css", "b/1.css", "a/1.css", "a/0.css"];
  for (const directory of ["a", "b/sub"]) mkdirSync(join(root, directory), { recursive: true });
  for (const file of files) writeFileSync(join(root, file), `.f${files.indexOf(file)} { color: red; }\n`);
  const order = (css: string) => [...css.matchAll(/\.f(\d)/g)].map(([, index]) => files[Number(index)]);

  try {
    for (let run = 0; run < 5; run++) {
      await build({ cwd: root, patterns: ["b/**/*.css", "*.css", "a"], outFile: "tea.css", preset: "standard", preflights: false });
      expect(order(readFileSync(join(root, "tea.css"), "utf8"))).toEqual(["reset.css", "z.css", "a/0.css", "a/1.css", "b/1.css", "b/2.css", "b/sub/0.css"]);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("tolerates a source file deleted between globbing and reading", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-read-enoent-"));
  const first = join(root, "first.html");
  const second = join(root, "second.html");
  const output = join(root, "tea.css");
  const open = fs.open.bind(fs);
  writeFileSync(first, '<div class="p:4"></div>\n');
  writeFileSync(second, '<div class="m:2"></div>\n');

  const mockOpen = async (...arguments_: Parameters<typeof fs.open>) => {
    if (String(arguments_[0]) === first) {
      const error = Object.assign(new Error(`ENOENT: no such file or directory, open '${first}'`), { code: "ENOENT" });
      throw error;
    }
    return await open(...arguments_);
  };
  const readSource = spyOn(fs, "open").mockImplementation(mockOpen as typeof fs.open);

  try {
    await build({ cwd: root, patterns: ["*.html"], outFile: output, preset: "standard", preflights: false });
    const css = readFileSync(output, "utf8");

    expect(css.includes("margin:")).toEqual(true);
    expect(css.includes("padding:")).toEqual(false);
  } finally {
    readSource.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("warns about a source file it cannot read and builds the rest", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-read-error-"));
  const first = join(root, "first.html");
  const second = join(root, "second.html");
  const output = join(root, "tea.css");
  const open = fs.open.bind(fs);
  writeFileSync(first, '<div class="p:4"></div>\n');
  writeFileSync(second, '<div class="m:2"></div>\n');

  const mockOpen = async (...arguments_: Parameters<typeof fs.open>) => {
    if (String(arguments_[0]) === first) throw Object.assign(new Error(`EACCES: permission denied, open '${first}'`), { code: "EACCES" });
    return await open(...arguments_);
  };
  const readSource = spyOn(fs, "open").mockImplementation(mockOpen as typeof fs.open);
  const warn = spyOn(consola, "warn").mockImplementation((() => {}) as unknown as typeof consola.warn);

  try {
    await build({ cwd: root, patterns: ["*.html"], outFile: output, preset: "standard", preflights: false });
    const css = readFileSync(output, "utf8");

    expect(css.includes("margin:")).toEqual(true);
    expect(css.includes("padding:")).toEqual(false);
    expect(warn.mock.calls.map(([message]) => message)).toEqual([`Could not read ${first}; it was not scanned.`]);
  } finally {
    warn.mockRestore();
    readSource.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("takes no tokens from a source with a NUL byte in its first 8 KiB on disk", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-binary-"));
  const output = join(root, "tea.css");
  mkdirSync(join(root, "src"));
  writeFileSync(join(root, "src/photo.jpg"), Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, ...Buffer.from('JFIF\0 <div class="p:4">')]));
  // Each 0xff decodes to a three-byte U+FFFD, so only the bytes on disk put this NUL inside 8 KiB.
  writeFileSync(join(root, "src/invalid.ts"), Buffer.concat([Buffer.alloc(8000, 0xff), Buffer.from('\0 <div class="p:4">')]));
  writeFileSync(join(root, "src/outside.ts"), `${"a".repeat(8192)}\0 <div class="m:2">`);

  try {
    await build({ cwd: root, patterns: ["src/*"], outFile: output, preset: "standard", preflights: false });
    const css = readFileSync(output, "utf8");

    expect(css.includes("margin:")).toEqual(true);
    expect(css.includes("padding:")).toEqual(false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("warns about a source over 16 MiB, does not scan it and builds the rest", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-oversized-"));
  const over = join(root, "over.html");
  const output = join(root, "tea.css");
  const limit = 16 * 1024 * 1024;
  writeFileSync(over, Buffer.concat([Buffer.from('<div class="p:4">'), Buffer.alloc(limit + 1 - 17, 0x20)]));
  writeFileSync(join(root, "small.html"), '<div class="m:2"></div>\n');
  const warn = spyOn(consola, "warn").mockImplementation((() => {}) as unknown as typeof consola.warn);

  try {
    await build({ cwd: root, patterns: ["*.html"], outFile: output, preset: "standard", preflights: false });
    const css = readFileSync(output, "utf8");

    expect(statSync(over).size).toEqual(limit + 1);
    expect(css.includes("margin:")).toEqual(true);
    expect(css.includes("padding:")).toEqual(false);
    expect(warn.mock.calls.map(([message]) => message)).toEqual([`Could not read ${over} (over 16 MiB); it was not scanned.`]);
  } finally {
    warn.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

const ENTRY = '@teacss;\n@presets "./preset.mjs";\n';

/** A project with the entry and `a.html`, removed when `run` finishes. */
async function withProject(run: (root: string) => Promise<void>) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-out-")));
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [["p:4", { padding: "1rem" }]] };');
  writeFileSync(join(root, "index.css"), ENTRY);
  writeFileSync(join(root, "a.html"), '<div class="p:4"></div>\n');
  try {
    await run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const refused = (root: string, outFile: string, patterns = ["*.html"]) =>
  build({ cwd: root, patterns, outFile, preflights: false }).then(
    () => undefined,
    (error: Error) => error.message,
  );

it("refuses an output that would destroy a file the project is configured from", async () => {
  await withProject(async (root) => {
    writeFileSync(join(root, "theme.css"), '@safelist "m:2";\n');
    writeFileSync(join(root, "index.css"), `@import "./theme.css";\n${ENTRY}`);
    writeFileSync(join(root, "package.json"), "{}\n");
    for (const file of ["index.css", "theme.css", "package.json"]) {
      const before = readFileSync(join(root, file), "utf8");
      expect(await refused(root, join(root, file))).toEqual(`--out-file cannot be ${join(root, file)}, which configures the project`);
      expect(readFileSync(join(root, file), "utf8")).toEqual(before);
    }
  });
});

it("refuses an output that would destroy an authored source and replaces an earlier output", async () => {
  await withProject(async (root) => {
    const shared = join(root, "shared.css");
    const page = join(root, "a.html");
    const html = readFileSync(page, "utf8");
    expect(await refused(root, page)).toEqual(`--out-file cannot be ${page}, a source file that is not CSS`);
    expect(readFileSync(page, "utf8")).toEqual(html);

    writeFileSync(shared, '@shortcut card "p:4";\n');
    expect(await refused(root, shared, ["*.html", "*.css"])).toEqual(`--out-file cannot be ${shared}, which declares TeaCSS directives`);
    expect(readFileSync(shared, "utf8")).toEqual('@shortcut card "p:4";\n');

    writeFileSync(shared, ".p\\:9 { padding: 9rem; }\n");
    expect(await refused(root, shared, ["*.html", "*.css"])).toBeUndefined();
    const css = readFileSync(shared, "utf8");
    expect(css).toContain("padding:1rem");
    expect(css).not.toContain("9rem");
  });
});

it("refuses an output that reaches a source through a link", async () => {
  await withProject(async (project) => {
    const root = join(project, "real");
    const linkedRoot = join(project, "linked");
    mkdirSync(join(root, "src"), { recursive: true });
    symlinkSync(root, linkedRoot);
    writeFileSync(join(root, "src/app.ts"), 'export const a = "p:4";\n');
    writeFileSync(join(root, "real.ts"), 'export const b = "m:2";\n');
    symlinkSync("src/app.ts", join(root, "out.css"));
    symlinkSync("../real.ts", join(root, "src/link.ts"));
    const refusedIn = (outFile: string) =>
      build({ cwd: linkedRoot, patterns: ["src/**/*"], outFile, preset: "standard", preflights: false }).then(
        () => undefined,
        (error: Error) => error.message,
      );

    expect(await refusedIn("out.css")).toEqual(`--out-file cannot be ${join(linkedRoot, "src/app.ts")}, a source file that is not CSS`);
    expect(await refusedIn("real.ts")).toEqual(`--out-file cannot be ${join(linkedRoot, "src/link.ts")}, a source file that is not CSS`);
    expect(readFileSync(join(root, "src/app.ts"), "utf8")).toEqual('export const a = "p:4";\n');
    expect(readFileSync(join(root, "real.ts"), "utf8")).toEqual('export const b = "m:2";\n');
  });
});

it("refuses an output that reaches the project's configuration through a link", async () => {
  await withProject(async (project) => {
    const root = join(project, "real");
    const linkedRoot = join(project, "linked");
    mkdirSync(root);
    symlinkSync(root, linkedRoot);
    writeFileSync(join(root, "a.html"), '<div class="p:4"></div>\n');
    writeFileSync(join(root, "package.json"), "{}\n");
    symlinkSync("package.json", join(root, "out.css"));
    const message = await build({ cwd: linkedRoot, patterns: ["*.html"], outFile: "out.css", preset: "standard", preflights: false }).catch((error: Error) => error.message);
    expect(message).toEqual(`--out-file cannot be ${join(linkedRoot, "package.json")}, which configures the project`);
    expect(readFileSync(join(root, "package.json"), "utf8")).toEqual("{}\n");
  });
});

it("leaves a link to the last output out of the sources", async () => {
  await withProject(async (root) => {
    mkdirSync(join(root, "src"));
    writeFileSync(join(root, "src/a.css"), ".a{color:red}\n");
    symlinkSync("../tea.css", join(root, "src/link.css"));
    writeFileSync(join(root, "tea.css"), ".stale{color:blue}\n");
    await build({ cwd: root, patterns: ["src/**/*"], outFile: "tea.css", preflights: false });
    const css = readFileSync(join(root, "tea.css"), "utf8");
    expect(css).toContain(".a{color:red}");
    expect(css).not.toContain(".stale");
  });
});

for (const [label, source, carried] of [
  ["an @import", '@import url("https://x.test/y.css");\n.a{@apply p:4;}', '@import url("https://x.test/y.css");'],
  ["a block @shortcut", "@shortcut card { p:4; }\n.a{@apply p:4;}", "@shortcut card { p:4; }"],
  ["an entry's @teacss and @shortcut", '@teacss;\n@shortcut card "p:4";\n.a{@apply p:4;}', '@shortcut card "p:4";'],
  ["an entry's @teacss and @radius", "@teacss;\n@radius small;\n.a{@apply p:4;}", "@radius small;"],
] as const) {
  it(`rebuilds over its own output when a merged CSS source carries ${label} through`, async () => {
    const root = mkdtempSync(join(tmpdir(), "teacss-cli-rebuild-"));
    const output = join(root, "src/tea.css");
    mkdirSync(join(root, "src"));
    writeFileSync(join(root, "src/a.css"), source);
    try {
      for (const minify of [false, true]) {
        const options = { cwd: root, patterns: ["src/**/*"], outFile: "src/tea.css", preset: "standard" as const, minify };
        await build(options);
        const first = readFileSync(output, "utf8");
        expect(first).toContain(carried);
        await build(options);
        expect(readFileSync(output, "utf8")).toEqual(first);
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
}

it("leaves the fonts a build wrote out of the next build's sources", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-font-sources-"));
  mkdirSync(join(root, "src"));
  writeFileSync(join(root, "src/a.css"), ".a{@apply font-family:sans;}");
  const options = { cwd: root, patterns: ["src/**/*"], outFile: "src/tea.css", preset: "standard" as const, splitCss: "multi" as const };
  try {
    await build(options);
    expect(readdirSync(join(root, "src")).sort()).toEqual(["a.css", "tea.css", "teacss-fonts"]);
    const first = readFileSync(join(root, "src/tea.css"), "utf8");
    await build(options);
    expect(readdirSync(join(root, "src")).sort()).toEqual(["a.css", "tea.css", "teacss-fonts"]);
    expect(readFileSync(join(root, "src/tea.css"), "utf8")).toEqual(first);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("scans a pattern that names a directory as the files below it and leaves generated files out", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-directory-pattern-"));
  mkdirSync(join(root, "styles/deep"), { recursive: true });
  writeFileSync(join(root, "styles/a.html"), '<div class="p:4"></div>\n');
  writeFileSync(join(root, "styles/deep/b.html"), '<div class="m:2"></div>\n');
  writeFileSync(join(root, "app.html"), '<div class="font-family:sans"></div>\n');
  const options = { cwd: root, patterns: ["styles", "app.html", "missing"], outFile: "styles/tea.css", preset: "standard" as const };
  const open = fs.open.bind(fs);
  const reads: string[] = [];
  const readSource = spyOn(fs, "open").mockImplementation((async (...arguments_: Parameters<typeof fs.open>) => {
    reads.push(String(arguments_[0]));
    return open(...arguments_);
  }) as typeof fs.open);
  const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
  const reportWarning = spyOn(consola, "warn").mockImplementation(ignoreLog);
  try {
    await build(options);
    const first = readFileSync(join(root, "styles/tea.css"), "utf8");
    expect(first).toContain(".p\\:4{padding:");
    expect(first).toContain(".m\\:2{margin:");
    await build(options);
    expect(readFileSync(join(root, "styles/tea.css"), "utf8")).toEqual(first);
    expect(readdirSync(join(root, "styles")).sort()).toEqual(["a.html", "deep", "tea.css", "teacss-fonts"]);
    expect(reads.filter((file) => file.includes("teacss-fonts"))).toEqual([]);
    expect(reportWarning.mock.calls).toEqual([]);
  } finally {
    readSource.mockRestore();
    reportWarning.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("walks no node_modules or .git below a pattern's base, scans a path a pattern names, and lets each pattern keep its meaning", async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-skipped-")));
  const pages = ["src/a.html", "src/node_modules/dep/a.html", "node_modules/pkg/a.html", "node_modules/pkg/sub/a.html", "node_modules/pkg/node_modules/dep/a.html", "node_modules/other/a.html", ".git/a.html"];
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
  writeFileSync(join(root, "index.css"), '@presets "./preset.mjs"; @teacss;');
  pages.forEach((page, index) => {
    mkdirSync(dirname(join(root, page)), { recursive: true });
    writeFileSync(join(root, page), `<div class="w:${index + 1}"></div>\n`);
  });
  const scanned = async (...patterns: string[]) => {
    await build({ cwd: root, patterns, outFile: "out/tea.css", preflights: false });
    const css = readFileSync(join(root, "out/tea.css"), "utf8");
    return pages.filter((_, index) => css.includes(`width:${index + 1}px`));
  };
  try {
    expect(await scanned("**/*.html")).toEqual(["src/a.html"]);
    expect(await scanned(".")).toEqual(["src/a.html"]);
    expect(await scanned("node_modules/pkg/*.html")).toEqual(["node_modules/pkg/a.html"]);
    expect(await scanned("node_modules/pkg")).toEqual(["node_modules/pkg/a.html", "node_modules/pkg/sub/a.html"]);
    expect(await scanned(".git/*.html")).toEqual([".git/a.html"]);
    expect(await scanned("**/*.html", "node_modules/pkg/*.html")).toEqual(["src/a.html", "node_modules/pkg/a.html"]);
    expect(await scanned("**/*.html", "node_modules/other/a.html")).toEqual(["src/a.html", "node_modules/other/a.html"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("never reads an output a build sealed back as a source, with --stdout or another --out-file", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-sealed-"));
  const source = '@import url("https://x.test/y.css");\n.a{color:red}\n';
  mkdirSync(join(root, "src"));
  writeFileSync(join(root, "src/a.css"), source);
  const options = { cwd: root, patterns: ["src/**/*.css"], preset: "standard" as const, preflights: false };
  try {
    await build({ ...options, outFile: "src/out.css" });
    expect(readFileSync(join(root, "src/out.css"), "utf8")).toStartWith(`${source}\n/* teacss-cli output `);
    const write = spyOn(process.stdout, "write").mockImplementation(() => true);
    try {
      await build({ ...options, stdout: true });
      expect(write.mock.calls.map(([chunk]) => String(chunk)).join("")).toEqual(source);
    } finally {
      write.mockRestore();
    }
    await build({ ...options, outFile: "other.css" });
    expect(readFileSync(join(root, "other.css"), "utf8")).toStartWith(`${source}\n/* teacss-cli output `);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("names a multi-mode output by its authored sources, not by a sealed output it skips", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-sealed-multi-"));
  mkdirSync(join(root, "src"));
  writeFileSync(join(root, "src/a.css"), '@import url("https://x.test/y.css");\n.a{color:red}\n');
  const options = { cwd: root, patterns: ["src/**/*.css"], preset: "standard" as const, preflights: false };
  try {
    await build({ ...options, outFile: "src/out.css" });
    await build({ ...options, outFile: "bundle.css", splitCss: "multi" as const });
    expect(existsSync(join(root, "bundle.css"))).toBe(true);
    expect(readdirSync(join(root, "src")).sort()).toEqual(["a.css", "out.css"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("refuses an output carrying a directive once it is edited by hand", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-edited-"));
  const output = join(root, "src/tea.css");
  mkdirSync(join(root, "src"));
  writeFileSync(join(root, "src/a.css"), '@import url("https://x.test/y.css");\n.a{@apply p:4;}');
  const options = { cwd: root, patterns: ["src/**/*"], outFile: "src/tea.css", preset: "standard" as const };
  try {
    await build(options);
    writeFileSync(output, readFileSync(output, "utf8").replace(".a{", ".edited{"));
    expect(await build(options).catch((error: Error) => error.message)).toEqual(`--out-file cannot be ${output}, which declares TeaCSS directives`);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("adds nothing to an output that carries no directive", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-plain-"));
  writeFileSync(join(root, "a.css"), ".a{@apply p:4;}");
  try {
    await build({ cwd: root, patterns: ["a.css"], outFile: "tea.css", preset: "standard", preflights: false });
    const css = readFileSync(join(root, "tea.css"), "utf8");
    expect(css).toStartWith(".a{padding:calc(var(--spacing) * 4);}");
    expect(css).not.toContain("teacss-cli");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("rebases the relative URLs of a merged CSS source onto the output's directory, and only there", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-rebase-"));
  mkdirSync(join(root, "src/sub"), { recursive: true });
  const unchanged = ['.b { mask: url(#m); background: url(/i.png), url(//cdn.test/i.png), url(https://cdn.test/i.png), url("data:image/png;base64,AA=="); }', '.c { content: "url(./i.png)"; } /* url(./i.png) @import "./x.css"; */'];
  const source = ['@import "./x.css";', "@import url(x.css) print;", ".a { background: url(./i.png), url(\"../j.png\"), URL( 'k.png?v=1#top' ); }", ...unchanged].join("\n");
  const rebased = ['@import "../src/sub/x.css";', "@import url(../src/sub/x.css) print;", ".a { background: url(../src/sub/i.png), url(\"../src/j.png\"), URL( '../src/sub/k.png?v=1#top' ); }", ...unchanged].join("\n");
  writeFileSync(join(root, "src/sub/z.css"), source);
  for (const file of ["x.css", "k.png"]) writeFileSync(join(root, "src/sub", file), "");
  const options = { cwd: root, patterns: ["src/sub/z.css"], preset: "standard" as const, preflights: false };
  const write = spyOn(process.stdout, "write").mockImplementation(() => true);
  try {
    await build({ ...options, outFile: "out/tea.css" });
    expect(readFileSync(join(root, "out/tea.css"), "utf8")).toStartWith(`${rebased}\n`);
    await build({ ...options, stdout: true });
    expect(write.mock.calls.map(([chunk]) => String(chunk)).join("")).toEqual(source);
    await build({ ...options, outFile: "src/sub/tea.css" });
    expect(readFileSync(join(root, "src/sub/tea.css"), "utf8")).toStartWith(`${source}\n`);
  } finally {
    write.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("rebases bare image-set() URLs, an @import URL after a comment, and a query-only URL onto its source file", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-rebase-sets-"));
  mkdirSync(join(root, "src/sub"), { recursive: true });
  const css = (rebased: (url: string) => string, self: string) =>
    [
      `@import /* theme */ "${rebased("x.css")}";`,
      `.a { background-image: image-set("${rebased("a.png")}" 1x, url(${rebased("b.png")}) 2x, '${rebased("c.avif")}' type("image/avif")); }`,
      `.b { background-image: -webkit-image-set("${rebased("d.png")}" 1x); mask: url(#m); content: "e.png"; }`,
      `.c { background: url(${self}?v=1), url('${self}?v=2#top'); }`,
    ].join("\n");
  writeFileSync(
    join(root, "src/sub/z.css"),
    css((url) => url, ""),
  );
  for (const file of ["x.css", "a.png", "b.png", "c.avif", "d.png"]) writeFileSync(join(root, "src/sub", file), "");
  const options = { cwd: root, patterns: ["src/sub/z.css"], preset: "standard" as const, preflights: false };
  try {
    await build({ ...options, outFile: "out/tea.css" });
    expect(readFileSync(join(root, "out/tea.css"), "utf8")).toStartWith(`${css((url) => `../src/sub/${url}`, "../src/sub/z.css")}\n`);
    await build({ ...options, outFile: "src/sub/tea.css" });
    expect(readFileSync(join(root, "src/sub/tea.css"), "utf8")).toStartWith(`${css((url) => url, "./z.css")}\n`);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("leaves a bare specifier or a bundler alias as written, and rebases a bare name only when its file is beside the source", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-rebase-bare-"));
  mkdirSync(join(root, "src/sub"), { recursive: true });
  mkdirSync(join(root, "node_modules/fakepkg"), { recursive: true });
  writeFileSync(join(root, "node_modules/fakepkg/style.css"), ".pkg{color:red}\n");
  writeFileSync(join(root, "src/sub/img.png"), "");
  writeFileSync(join(root, "src/sub/my img.png"), "");
  writeFileSync(join(root, "src/sub/a(1).png"), "");
  const kept = ['@import "fakepkg/style.css";', '@import "@fontsource/inter/400.css";', ".a { background: url(@/assets/logo.png), url(~/x.png), url(missing.png); }"];
  writeFileSync(join(root, "src/sub/z.css"), [...kept, '.b { background: url(img.png), url(my%20img.png), url(./gone.png), url(my\\ img.png), url("my\\20 img.png"), url(a\\(1\\).png); }'].join("\n"));
  try {
    await build({ cwd: root, patterns: ["src/**/*.css"], outFile: "out/tea.css", preset: "standard", preflights: false });
    expect(readFileSync(join(root, "out/tea.css"), "utf8")).toStartWith([...kept, '.b { background: url(../src/sub/img.png), url(../src/sub/my%20img.png), url(../src/sub/gone.png), url(../src/sub/my\\ img.png), url("../src/sub/my\\20 img.png"), url(../src/sub/a\\(1\\).png); }'].join("\n"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("escapes the directory names a rebased URL gains", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-rebase-escape-"));
  mkdirSync(join(root, "src/my dir#1 (old)"), { recursive: true });
  writeFileSync(join(root, "src/my dir#1 (old)/z.css"), ".a { background: url(./i.png), url('../j.png'); }");
  try {
    await build({ cwd: root, patterns: ["src/**/*.css"], outFile: "tea.css", preset: "standard", preflights: false });
    expect(readFileSync(join(root, "tea.css"), "utf8")).toEqual(".a { background: url(./src/my%20dir%231%20%28old%29/i.png), url('./src/j.png'); }");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("rebases a URL whose hex escape ends in a space or that starts with an escape, and leaves an escaped backslash anchored", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-rebase-hex-"));
  mkdirSync(join(root, "src/sub"), { recursive: true });
  for (const file of ["my img.png", "a.png"]) writeFileSync(join(root, "src/sub", file), "");
  writeFileSync(join(root, "src/sub/z.css"), '.a { background: url(my\\20 img.png), url("\\61.png"), url(\\61 .png), url("\\\\server/x.png"); }');
  try {
    await build({ cwd: root, patterns: ["src/**/*.css"], outFile: "out/tea.css", preset: "standard", preflights: false });
    expect(readFileSync(join(root, "out/tea.css"), "utf8")).toEqual('.a { background: url(../src/sub/my\\20 img.png), url("../src/sub/\\61.png"), url(../src/sub/\\61 .png), url("\\\\server/x.png"); }');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("leads a merged output with its sources' @import rules, after one @charset and the @layer statements ordering them", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-hoist-"));
  mkdirSync(join(root, "sub/deeper"), { recursive: true });
  writeFileSync(join(root, "a.css"), '@charset "UTF-8";\n@layer reset, base;\n.a{color:red}\n');
  writeFileSync(join(root, "sub/b.css"), '.b{color:blue}\n@import "./x.css" layer(base);\n@IMPORT url(y.css) print');
  writeFileSync(join(root, "sub/deeper/c.css"), '@layer late;\n@charset "ascii";\n.c{color:green}\n');
  try {
    await build({ cwd: root, patterns: ["**/*.css"], outFile: "out/tea.css", preset: "standard", preflights: false });
    expect(readFileSync(join(root, "out/tea.css"), "utf8")).toStartWith(['@charset "UTF-8";', "@layer reset, base;", '@import "../sub/x.css" layer(base);', "@IMPORT url(y.css) print;", ".a{color:red}\n", ".b{color:blue}\n", "@layer late;\n.c{color:green}\n"].join("\n"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("leads a merged output with a @charset only when it declares UTF-8, and drops every other", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-charset-"));
  mkdirSync(join(root, "sub/deeper"), { recursive: true });
  writeFileSync(join(root, "a.css"), ".a{color:red}\n");
  writeFileSync(join(root, "sub/b.css"), '@charset "iso-8859-1";\n.b{color:blue}\n');
  const options = { cwd: root, patterns: ["**/*.css"], outFile: "out/tea.css", preset: "standard" as const, preflights: false };
  try {
    await build(options);
    expect(readFileSync(join(root, "out/tea.css"), "utf8")).toEqual(".a{color:red}\n\n.b{color:blue}\n");
    writeFileSync(join(root, "sub/deeper/c.css"), '@charset "utf-8";\n.c{color:green}\n');
    await build(options);
    expect(readFileSync(join(root, "out/tea.css"), "utf8")).toEqual('@charset "utf-8";\n.a{color:red}\n\n.b{color:blue}\n\n.c{color:green}\n');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("leaves a final @import that ends in an escape where it stands, since a semicolon after it would be escaped", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-hoist-escape-"));
  writeFileSync(join(root, "a.css"), '.a{color:red}\n@import "x.css" \\');
  try {
    await build({ cwd: root, patterns: ["a.css"], outFile: "tea.css", preset: "standard", preflights: false });
    expect(readFileSync(join(root, "tea.css"), "utf8")).toStartWith('.a{color:red}\n@import "x.css" \\\n/* teacss-cli output ');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("keeps a byte order mark leading a merged output and an unfinished final @import where it stands", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-hoist-bom-"));
  mkdirSync(join(root, "sub"));
  writeFileSync(join(root, "a.css"), '\uFEFF.a{color:red}\n@import "x.css";\n');
  writeFileSync(join(root, "sub/b.css"), '.b{color:blue}\n@import "y.css');
  try {
    await build({ cwd: root, patterns: ["**/*.css"], outFile: "tea.css", preset: "standard", preflights: false });
    expect(readFileSync(join(root, "tea.css"), "utf8")).toStartWith('\uFEFF@import "x.css";\n.a{color:red}\n\n.b{color:blue}\n@import "y.css');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("replaces the output in one step, keeps its mode and leaves no temporary file", async () => {
  await withProject(async (root) => {
    const output = join(root, "out.css");
    writeFileSync(output, "old\n");
    chmodSync(output, 0o640);
    const before = statSync(output).ino;
    await build({ cwd: root, patterns: ["*.html"], outFile: output, preflights: false });
    expect(readFileSync(output, "utf8")).toContain("padding:1rem");
    expect(statSync(output).ino === before).toEqual(false);
    expect(statSync(output).mode & 0o777).toEqual(0o640);
    expect(readdirSync(root).filter((name) => name.endsWith(".tmp"))).toEqual([]);
  });
});

it("leaves an output whose content would not change untouched", async () => {
  await withProject(async (root) => {
    const output = join(root, "out.css");
    await build({ cwd: root, patterns: ["*.html"], outFile: output, preflights: false });
    const before = statSync(output);
    await build({ cwd: root, patterns: ["*.html"], outFile: output, preflights: false });
    const after = statSync(output);
    expect(after.ino).toEqual(before.ino);
    expect(after.mtimeMs).toEqual(before.mtimeMs);
  });
});

it("writes in place when the output's directory is read-only and fails on a read-only output", async () => {
  await withProject(async (root) => {
    const dist = join(root, "dist");
    const output = join(dist, "out.css");
    mkdirSync(dist);
    writeFileSync(output, "old\n");
    chmodSync(dist, 0o555);
    try {
      await build({ cwd: root, patterns: ["*.html"], outFile: output, preflights: false });
      expect(readFileSync(output, "utf8")).toContain("padding:1rem");
    } finally {
      chmodSync(dist, 0o755);
    }
    writeFileSync(output, "old\n");
    chmodSync(output, 0o444);
    const failure = await refused(root, output);
    expect(failure).toContain("EACCES");
    expect(readFileSync(output, "utf8")).toEqual("old\n");
  });
});

it("writes through a symbolic link to the output instead of replacing the link", async () => {
  await withProject(async (root) => {
    const real = join(root, "real.css");
    const link = join(root, "link.css");
    writeFileSync(real, "old\n");
    symlinkSync(real, link);
    await build({ cwd: root, patterns: ["*.html"], outFile: link, preflights: false });
    expect(lstatSync(link).isSymbolicLink()).toEqual(true);
    expect(readFileSync(real, "utf8")).toContain("padding:1rem");
  });
});

it("builds external absolute entry patterns with identical generated CSS across overlapping patterns", async () => {
  const external = mkdtempSync(join(tmpdir(), "teacss-cli-external-"));
  const output = join(external, "tea.css");
  const source = join(external, "a.html");
  writeFileSync(source, '<div class="p:4 m:2"></div>');
  writeFileSync(join(external, "b.html"), '<div class="d:flex"></div>');
  try {
    const options = { cwd: import.meta.dir, outFile: output, preset: "standard" as const, preflights: false };
    await build({ ...options, patterns: [`${external}/*.html`] });
    const first = readFileSync(output, "utf8");
    expect(first).toContain("padding:calc(var(--spacing) * 4)");
    expect(first).toContain("display:flex");
    await build({ ...options, patterns: [join(external, "b.html"), source, `${external}/*.html`] });
    expect(readFileSync(output, "utf8")).toEqual(first);
  } finally {
    rmSync(external, { recursive: true, force: true });
  }
});

it.each(["missing", "empty", "exact", "existing", "file-alias"])(
  "watches %s external declaration roots independently of CLI entry patterns",
  async (shape) => {
    const local = mkdtempSync(join(tmpdir(), "teacss-cli-declaration-"));
    const external = mkdtempSync(join(tmpdir(), "teacss-cli-declaration-source-"));
    const sourceRoot = join(external, "missing");
    const fileAlias = shape === "file-alias";
    const physical = join(external, "physical");
    const file = join(fileAlias ? physical : sourceRoot, "defs.css");
    const output = join(local, "tea.css");
    if (shape !== "missing") await fs.mkdir(sourceRoot);
    if (fileAlias) {
      await fs.mkdir(physical);
      symlinkSync(file, join(sourceRoot, "defs.css"));
    }
    if (shape === "existing" || fileAlias) writeFileSync(file, '@shortcut external-probe "base:rule"; @safelist "external-probe";');
    writeFileSync(join(local, "page.html"), "base:rule");
    writeFileSync(join(local, "preset.mjs"), 'export default { name: "fixture", rules: [["base:rule", { width: "101px" }], ["next:rule", { width: "102px" }], ["unloaded:rule", { height: "999px" }]] };');
    writeFileSync(join(local, "sources.css"), `@source "${shape === "exact" ? file : `${sourceRoot}/**/*`}"; @source "!${sourceRoot}/ignored.css";`);
    writeFileSync(join(local, "index.css"), '@presets "./preset.mjs"; @import "./sources.css"; @teacss;');
    const session = await build({ cwd: local, patterns: ["page.html"], outFile: output, preflights: false, watch: true });
    const waitCss = async (expected: string, present = true) => {
      let css = "";
      for (let poll = 0; poll < 150; poll++) {
        try {
          css = readFileSync(output, "utf8");
        } catch {}
        if (css.includes(expected) === present) break;
        await Bun.sleep(20);
      }
      expect(css.includes(expected)).toBe(present);
      expect(css).not.toContain("999px");
    };
    try {
      await waitCss("101px");
      await fs.mkdir(sourceRoot, { recursive: true });
      writeFileSync(join(sourceRoot, "ignored.css"), '@shortcut ignored "unloaded:rule"; @safelist "ignored";');
      writeFileSync(join(sourceRoot, "unloaded.html"), "unloaded:rule");
      writeFileSync(file, '@shortcut external-probe "next:rule"; @safelist "external-probe";');
      await waitCss(".external-probe{width:102px;}");
      rmSync(fileAlias ? file : sourceRoot, { recursive: true });
      await waitCss(".external-probe", false);
      await fs.mkdir(sourceRoot, { recursive: true });
      writeFileSync(file, '@shortcut external-probe "base:rule"; @safelist "external-probe";');
      await waitCss(".external-probe{width:101px;}");
      if (fileAlias) {
        const replacement = join(external, "replacement.css");
        writeFileSync(replacement, '@shortcut external-probe "next:rule"; @safelist "external-probe";');
        rmSync(join(sourceRoot, "defs.css"));
        symlinkSync(replacement, join(sourceRoot, "defs.css"));
        await waitCss(".external-probe{width:102px;}");
        writeFileSync(file, '@shortcut external-probe "base:rule"; @safelist "external-probe";');
        await waitCss(".external-probe{width:102px;}");
      }
    } finally {
      await session.dispose();
      rmSync(local, { recursive: true, force: true });
      rmSync(external, { recursive: true, force: true });
    }
  },
  15000,
);

it("recovers a failed staging attempt from a newly declared external source root", async () => {
  const logs = captureLogs();
  const local = mkdtempSync(join(tmpdir(), "teacss-cli-source-recovery-"));
  const external = mkdtempSync(join(tmpdir(), "teacss-cli-recovery-external-"));
  const sourceRoot = join(external, "future");
  const failure = join(external, "failed");
  const entry = join(local, "index.css");
  const output = join(local, "tea.css");
  writeFileSync(join(local, "page.html"), "base:rule");
  writeFileSync(
    join(local, "preset.mjs"),
    `import { writeFileSync } from "node:fs"; export default { name: "fixture", rules: [["base:rule", { width: "101px" }], ["next:rule", { width: "102px" }]], configResolved(config) { if (config.content?.filesystem?.length && !config.shortcuts.some(([name]) => name === "gate")) { writeFileSync(${JSON.stringify(failure)}, "waiting for gate declaration"); throw new Error("waiting for gate declaration"); } } };`,
  );
  writeFileSync(entry, '@presets "./preset.mjs"; @teacss;');
  const session = await build({ cwd: local, patterns: ["page.html"], outFile: output, preflights: false, watch: true });
  try {
    for (let poll = 0; poll < 150; poll++) {
      try {
        if (readFileSync(output, "utf8").includes("101px")) break;
      } catch {}
      await Bun.sleep(20);
    }
    expect(readFileSync(output, "utf8")).toContain("101px");
    const nextEntry = `@presets "./preset.mjs"; @source "${sourceRoot}/**/*.css"; @teacss;`;
    writeFileSync(entry, nextEntry);
    // The watcher registers tea.css right after the first build. Bun drops native events that land
    // while another fs.watch is being registered in the process, so rewrite the entry until the
    // staging attempt starts.
    for (let poll = 1; poll <= 150 && !existsSync(failure); poll++) {
      if (poll % 25 === 0) writeFileSync(entry, nextEntry);
      await Bun.sleep(20);
    }
    expect(readFileSync(failure, "utf8")).toBe("waiting for gate declaration");
    expect(readFileSync(output, "utf8")).toContain("101px");
    await fs.mkdir(sourceRoot);
    writeFileSync(join(sourceRoot, "defs.css"), '@shortcut gate "next:rule"; @safelist "gate";');
    let css = "";
    for (let poll = 0; poll < 150; poll++) {
      css = readFileSync(output, "utf8");
      if (css.includes(".gate{width:102px;}")) break;
      await Bun.sleep(20);
    }
    expect(css).toContain(".gate{width:102px;}");
    logs.check("waiting for gate declaration");
  } finally {
    await session.dispose();
    rmSync(local, { recursive: true, force: true });
    rmSync(external, { recursive: true, force: true });
  }
}, 10000);

it.each(["resolved", "factory failure", "staging failure", "permanent factory failure"])(
  "settles declarations created during a CLI reload: %s",
  async (phase) => {
    const logs = captureLogs();
    const local = mkdtempSync(join(tmpdir(), "teacss-cli-reload-race-"));
    const external = mkdtempSync(join(tmpdir(), "teacss-cli-reload-external-"));
    const file = join(external, "defs.css");
    const entry = join(local, "index.css");
    const attemptsRoot = mkdtempSync(join(tmpdir(), "teacss-attempt-count-"));
    const calls = join(attemptsRoot, "attempts.txt");
    const permanent = phase === "permanent factory failure";
    const output = join(local, "tea.css");
    writeFileSync(join(local, "page.html"), "base:rule");
    const rules = '[["base:rule", { width: "101px" }], ["next:rule", { width: "137px" }]]';
    writeFileSync(join(local, "base.mjs"), `export default { name: "base", rules: ${rules} };`);
    const mutate = `if (!existsSync(${JSON.stringify(file)})) { writeFileSync(${JSON.stringify(file)}, '@shortcut gate "next:rule"; @safelist "gate";'); await new Promise(resolve => setTimeout(resolve, 300)); ${phase === "resolved" ? "" : 'throw new Error("injected reload failure");'} }`;
    writeFileSync(
      join(local, "next.mjs"),
      `import { appendFileSync, existsSync, writeFileSync } from "node:fs"; export default ${permanent || phase === "factory failure" ? `async () => { appendFileSync(${JSON.stringify(calls)}, "."); await new Promise(resolve => setTimeout(resolve, 100)); ${mutate} ${permanent ? 'throw new Error("permanent failure");' : ""} return { name: "next", rules: ${rules} }; }` : `{ name: "next", rules: ${rules}, async configResolved(config) { if (config.content?.filesystem?.length) { ${mutate} } } }`};`,
    );
    writeFileSync(entry, '@presets "./base.mjs"; @teacss;');
    const session = await build({ cwd: local, patterns: ["page.html"], outFile: output, preflights: false, watch: true });
    const waitCss = async (text: string) => {
      let css = "";
      for (let poll = 0; poll < 150; poll++) {
        try {
          css = readFileSync(output, "utf8");
        } catch {}
        if (css.includes(text)) break;
        await Bun.sleep(20);
      }
      expect(css).toContain(text);
    };
    try {
      await waitCss("101px");
      const nextEntry = `@presets "./next.mjs"; @source "${external}/**/*.css"; @teacss;`;
      writeFileSync(entry, nextEntry);
      // Under heavy load the native watcher occasionally never delivers this write to any watcher in
      // the process. Rewrite the entry only while no reload has begun; the assertions below still
      // cover how a started reload settles the declaration it creates.
      const reloadStarted = () => existsSync(file) || existsSync(calls);
      for (let poll = 1; poll <= 150 && !reloadStarted(); poll++) {
        if (poll % 50 === 0) writeFileSync(entry, nextEntry);
        await Bun.sleep(20);
      }
      expect(reloadStarted()).toBe(true);
      if (permanent) {
        let count = 0;
        for (let poll = 0; poll < 150; poll++) {
          try {
            count = readFileSync(calls, "utf8").length;
          } catch {}
          if (count >= 2) break;
          await Bun.sleep(20);
        }
        expect(count).toBeGreaterThanOrEqual(2);
        await Bun.sleep(500);
        const settled = readFileSync(calls, "utf8").length;
        await Bun.sleep(300);
        expect(readFileSync(calls, "utf8").length).toBe(settled);
        expect(readFileSync(output, "utf8")).toContain("101px");
        expect(readFileSync(output, "utf8")).not.toContain("137px");
      } else await waitCss(".gate{width:137px;}");
      logs.check(...(phase === "resolved" ? [] : permanent ? ["injected reload failure", "permanent failure"] : ["injected reload failure"]));
    } finally {
      await session.dispose();
      rmSync(attemptsRoot, { recursive: true, force: true });
      rmSync(local, { recursive: true, force: true });
      rmSync(external, { recursive: true, force: true });
    }
  },
  10000,
);

it("observes declarations created before new native Node CLI reload watchers attach", async () => {
  const local = mkdtempSync(join(tmpdir(), "teacss-node-cli-reload-"));
  const external = mkdtempSync(join(tmpdir(), "teacss-node-cli-source-"));
  const file = join(external, "defs.css");
  const entry = join(local, "index.css");
  const output = join(local, "tea.css");
  writeFileSync(join(local, "page.html"), "base:rule");
  writeFileSync(
    join(local, "preset.mjs"),
    `import { existsSync, writeFileSync } from "node:fs"; export default { name: "fixture", rules: [["base:rule", { width: "101px" }], ["next:rule", { width: "137px" }]], async configResolved(config) { if (config.content?.filesystem?.length && !existsSync(${JSON.stringify(file)})) { writeFileSync(${JSON.stringify(file)}, '@shortcut gate "next:rule"; @safelist "gate";'); await new Promise(resolve => setTimeout(resolve, 300)); } } };`,
  );
  writeFileSync(entry, '@presets "./preset.mjs"; @teacss;');
  const script = `
    import { build } from ${JSON.stringify(new URL("../dist/index.mjs", import.meta.url).href)};
    import { readFileSync, writeFileSync } from "node:fs";
    const output = ${JSON.stringify(output)};
    const session = await build(${JSON.stringify({ cwd: local, patterns: ["page.html"], outFile: output, preflights: false, watch: true })});
    async function waitCss(expected) {
      let css = "";
      for (let poll = 0; poll < 150; poll++) {
        try { css = readFileSync(output, "utf8"); } catch {}
        if (css.includes(expected)) return;
        await new Promise(resolve => setTimeout(resolve, 20));
      }
      throw new Error("Missing " + expected + " in " + css);
    }
    try {
      await waitCss("101px");
      writeFileSync(${JSON.stringify(entry)}, ${JSON.stringify(`@presets "./preset.mjs"; @source "${external}/**/*.css"; @teacss;`)});
      await waitCss(".gate{width:137px;}");
    } finally { await session.dispose(); }
  `;
  const child = Bun.spawn(["node", "--input-type=module", "--eval", script], { stdout: "pipe", stderr: "pipe" });
  try {
    const [status, stderr] = await Promise.all([child.exited, new Response(child.stderr).text(), new Response(child.stdout).text()]);
    expect({ status, stderr }).toEqual({ status: 0, stderr: "" });
  } finally {
    child.kill();
    await child.exited;
    rmSync(local, { recursive: true, force: true });
    rmSync(external, { recursive: true, force: true });
  }
}, 10000);

it("replaces an errored native declaration watcher before observing a future nested member", async () => {
  const logs = captureLogs();
  const local = nativeFs.realpathSync(nativeFs.mkdtempSync(join(tmpdir(), "teacss-native-error-")));
  const external = nativeFs.realpathSync(nativeFs.mkdtempSync(join(tmpdir(), "teacss-native-error-source-")));
  nativeFs.mkdirSync(join(external, "nested"));
  nativeFs.mkdirSync(join(external, "unseen"));
  const entry = join(local, "index.css");
  const entryText = `@presets "./preset.mjs"; @source "${external}/**/*.css"; @safelist "control:rule"; @teacss;`;
  nativeFs.writeFileSync(entry, entryText);
  nativeFs.writeFileSync(join(external, "nested", "defs.css"), '@shortcut original "first:rule"; @safelist "original";');
  nativeFs.writeFileSync(join(local, "preset.mjs"), 'export default { name: "fixture", rules: [["first:rule", { width: "101px" }], ["future:rule", { width: "103px" }], ["control:rule", { height: "201px" }]] };');
  const handles: nativeFs.FSWatcher[] = [];
  const closed = new Set<nativeFs.FSWatcher>();
  const watch = nativeFs.watch;
  const intercepted = spyOn(nativeFs, "watch").mockImplementation(((...args: Parameters<typeof nativeFs.watch>) => {
    const handle = watch(...args);
    const options: unknown = args[1];
    if (String(args[0]) === external && typeof options === "object" && options !== null && "recursive" in options && options.recursive) {
      handles.push(handle);
      handle.on("close", () => closed.add(handle));
    }
    return handle;
  }) as typeof nativeFs.watch);
  let close: (() => Promise<void>) | undefined;
  try {
    nativeFs.writeFileSync(join(local, "page.html"), "");
    const output = join(local, "tea.css");
    const session = await build({ cwd: local, patterns: ["page.html"], outFile: output, preflights: false, watch: true });
    close = () => session.dispose();
    const readCss = async () => {
      try {
        return nativeFs.readFileSync(output, "utf8");
      } catch {
        return "";
      }
    };
    let css = "";
    for (let poll = 0; poll < 150; poll++) {
      css = await readCss();
      if (css.includes("101px") && css.includes("201px")) break;
      await Bun.sleep(20);
    }
    expect(css).toContain("101px");
    expect(css).toContain("201px");
    expect(handles).toHaveLength(1);
    const failure = Object.assign(new Error("controlled native watcher fault"), { code: "EIO" });
    handles[0].emit("error", failure);
    for (let poll = 0; poll < 150 && handles.length < 2; poll++) await Bun.sleep(20);
    expect(closed.has(handles[0])).toBe(true);
    expect(handles).toHaveLength(2);
    nativeFs.writeFileSync(join(external, "unseen", "future.css"), '@shortcut future "future:rule"; @safelist "future";');
    for (let poll = 0; poll < 150; poll++) {
      css = await readCss();
      if (css.includes("103px")) break;
      await Bun.sleep(20);
    }
    expect(css).toContain("101px");
    expect(css).toContain("103px");
    expect(css).toContain("201px");
    expect(nativeFs.readFileSync(entry, "utf8")).toBe(entryText);
    logs.check(failure);
  } finally {
    await close?.();
    intercepted.mockRestore();
    nativeFs.rmSync(local, { recursive: true, force: true });
    nativeFs.rmSync(external, { recursive: true, force: true });
  }
}, 15000);

it.skipIf(process.getuid?.() === 0)("warns about a source directory it cannot list and builds the rest", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-unreadable-"));
  const locked = join(root, "src/locked");
  const output = join(root, "tea.css");
  nativeFs.mkdirSync(locked, { recursive: true });
  writeFileSync(join(root, "src/page.html"), '<div class="test:read"></div>');
  writeFileSync(join(locked, "page.html"), '<div class="test:locked"></div>');
  writeFileSync(join(root, "index.css"), '@presets "./preset.mjs"; @teacss;');
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "unreadable", rules: [[/^test:(.+)$/, ([, name]) => ({ "--name": name })]] };');
  nativeFs.chmodSync(locked, 0o000);
  const warn = spyOn(consola, "warn").mockImplementation(Object.assign(() => undefined, { raw: () => undefined }));
  try {
    await build({ cwd: root, patterns: ["src/**/*.html"], outFile: output, preflights: false });
    expect(readFileSync(output, "utf8")).toContain("--name:read");
    expect(warn.mock.calls.map((call) => String(call[0]))).toEqual([`Could not list ${locked}; its files were not scanned.`]);
  } finally {
    warn.mockRestore();
    nativeFs.chmodSync(locked, 0o755);
    rmSync(root, { recursive: true, force: true });
  }
});
