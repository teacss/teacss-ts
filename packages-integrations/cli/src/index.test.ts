import { expect, it, spyOn } from "bun:test";
import { promises as fs, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
  const readFile = fs.readFile.bind(fs);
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

  const mockReadFile = async (...arguments_: Parameters<typeof fs.readFile>) => {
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
    return await readFile(...arguments_);
  };
  const readSource = spyOn(fs, "readFile").mockImplementation(mockReadFile as typeof fs.readFile);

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

it("tolerates a source file deleted between globbing and reading", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-read-enoent-"));
  const first = join(root, "first.html");
  const second = join(root, "second.html");
  const output = join(root, "tea.css");
  const readFile = fs.readFile.bind(fs);
  writeFileSync(first, '<div class="p:4"></div>\n');
  writeFileSync(second, '<div class="m:2"></div>\n');

  const mockReadFile = async (...arguments_: Parameters<typeof fs.readFile>) => {
    if (String(arguments_[0]) === first) {
      const error = Object.assign(new Error(`ENOENT: no such file or directory, open '${first}'`), { code: "ENOENT" });
      throw error;
    }
    return await readFile(...arguments_);
  };
  const readSource = spyOn(fs, "readFile").mockImplementation(mockReadFile as typeof fs.readFile);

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

it("reports the first source read error in scan order", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-read-error-"));
  const first = join(root, "first.html");
  const second = join(root, "second.html");
  const sourceFiles = new Set([first, second]);
  const readFile = fs.readFile.bind(fs);
  const firstError = new Error("first source read failed");
  const laterError = new Error("later source read failed");
  let sawSource = false;
  writeFileSync(first, '<div class="p:4"></div>\n');
  writeFileSync(second, '<div class="m:2"></div>\n');

  const mockReadFile = async (...arguments_: Parameters<typeof fs.readFile>) => {
    if (!sourceFiles.has(String(arguments_[0]))) return await readFile(...arguments_);
    if (!sawSource) {
      sawSource = true;
      await Bun.sleep(10);
      throw firstError;
    }
    throw laterError;
  };
  const readSource = spyOn(fs, "readFile").mockImplementation(mockReadFile as typeof fs.readFile);

  try {
    let rejection: unknown;
    try {
      await build({ cwd: root, patterns: ["first.html", "second.html"], outFile: join(root, "tea.css"), preset: "standard", preflights: false });
    } catch (error) {
      rejection = error;
    }
    expect(rejection === firstError).toEqual(true);
  } finally {
    readSource.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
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
