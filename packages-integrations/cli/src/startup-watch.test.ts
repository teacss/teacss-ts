import { expect, it, spyOn } from "bun:test";
import { AsyncLocalStorage } from "node:async_hooks";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SourceWatchRegistry } from "@teacss/config/internal/source-scan";
import { type ConsolaReporter, consola } from "consola";
import { captureLogs } from "../../../scripts/test-logs";
import { build } from "./index";
import * as host from "./watcher";

// Bun's CSS bundler merges equal rules, so `.probe` may sit inside a selector list.
const probeDeclares = (css: string, property: "padding" | "margin") => new RegExp(String.raw`\.probe(?![\w-])[^{}]*\{[^}]*\b${property}\b`).test(css);
const engineStats = () => ((globalThis as any)[Symbol.for("@teacss/engine/stats")] ??= { rust: 0, ts: 0, fallbacks: Object.create(null) }) as { fallbacks: Record<string, number> };
const fallbackCount = () => Object.values(engineStats().fallbacks).reduce((sum, count) => sum + count, 0);

it("replays declaration changes made while the host watcher is still loading", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-startup-"));
  const external = mkdtempSync(join(tmpdir(), "teacss-cli-startup-source-"));
  const output = join(root, "tea.css");
  const source = join(external, "defs.css");
  writeFileSync(source, '@shortcut probe "base:rule"; @safelist "probe";');
  writeFileSync(join(root, "page.html"), "base:rule");
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [["base:rule", { width: "101px" }], ["next:rule", { width: "102px" }]] };');
  writeFileSync(join(root, "index.css"), `@presets "./preset.mjs"; @source "${external}/**/*.css"; @teacss;`);
  let entered!: () => void;
  let release!: () => void;
  const started = new Promise<void>((done) => {
    entered = done;
  });
  const paused = new Promise<void>((done) => {
    release = done;
  });
  const getWatcher = host.getWatcher;
  const held = spyOn(host, "getWatcher").mockImplementation(async (...args) => {
    if (args[0]?.cwd === root) {
      entered();
      await paused;
    }
    return getWatcher(...args);
  });
  const errors: unknown[][] = [];
  const scope = new AsyncLocalStorage<boolean>();
  const reporter: ConsolaReporter = {
    log(log) {
      if (scope.getStore() && log.type === "error") errors.push(log.args);
    },
  };
  consola.addReporter(reporter);
  const pending = scope.run(true, () => build({ cwd: root, patterns: ["page.html"], outFile: output, preflights: false, watch: true }));
  try {
    await started;
    writeFileSync(source, '@shortcut probe "next:rule"; @safelist "probe";');
    await Bun.sleep(120);
    release();
    await pending;
    for (let poll = 0; poll < 100; poll++) {
      try {
        if (readFileSync(output, "utf8").includes("102px")) break;
      } catch {}
      await Bun.sleep(20);
    }
    expect(readFileSync(output, "utf8")).toContain("102px");
    expect(errors).toEqual([]);
  } finally {
    release();
    held.mockRestore();
    consola.removeReporter(reporter);
    await (await pending).dispose();
    rmSync(root, { recursive: true, force: true });
    rmSync(external, { recursive: true, force: true });
  }
});

it("retries an unchanged declaration after watch reconciliation failed", async () => {
  const logs = captureLogs();
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-reconcile-"));
  const external = mkdtempSync(join(tmpdir(), "teacss-cli-reconcile-source-"));
  const source = join(external, "defs.css");
  const output = join(root, "tea.css");
  const next = '@shortcut probe "next:rule"; @safelist "probe";';
  writeFileSync(source, '@shortcut probe "base:rule"; @safelist "probe";');
  writeFileSync(join(root, "page.html"), "base:rule");
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [["base:rule", { width: "101px" }], ["next:rule", { width: "102px" }]] };');
  writeFileSync(join(root, "index.css"), `@presets "./preset.mjs"; @source "${external}/**/*.css"; @teacss;`);
  const session = await build({ cwd: root, patterns: ["page.html"], outFile: output, preflights: false, watch: true });
  const reconcile = SourceWatchRegistry.prototype.reconcile;
  let armed = false;
  let calls = 0;
  let rejected = false;
  const intercepted = spyOn(SourceWatchRegistry.prototype, "reconcile").mockImplementation(function (this: SourceWatchRegistry, planning) {
    if (armed && planning.plans.some((plan) => plan.directory === external) && ++calls >= 2) {
      rejected = true;
      throw new Error("injected reconciliation failure");
    }
    return reconcile.call(this, planning);
  });
  try {
    for (let poll = 0; poll < 100; poll++) {
      try {
        if (readFileSync(output, "utf8").includes("101px")) break;
      } catch {}
      await Bun.sleep(20);
    }
    expect(readFileSync(output, "utf8")).toContain("101px");
    armed = true;
    writeFileSync(source, next);
    for (let poll = 0; poll < 100 && !rejected; poll++) await Bun.sleep(20);
    expect(rejected).toBe(true);
    armed = false;
    writeFileSync(source, next);
    for (let poll = 0; poll < 100 && !readFileSync(output, "utf8").includes("102px"); poll++) await Bun.sleep(20);
    expect(readFileSync(output, "utf8")).toContain("102px");
    logs.check("injected reconciliation failure");
  } finally {
    intercepted.mockRestore();
    await session.dispose();
    rmSync(root, { recursive: true, force: true });
    rmSync(external, { recursive: true, force: true });
  }
});

it("rebuilds a Standard-only declaration change in watch mode", async () => {
  // `@presets "standard"` resolves from the entry, so the fixture lives inside the workspace.
  mkdirSync(join(import.meta.dir, ".tmp"), { recursive: true });
  const root = mkdtempSync(join(import.meta.dir, ".tmp", "standard-decl-"));
  const defs = join(root, "defs");
  const output = join(root, "tea.css");
  mkdirSync(defs);
  writeFileSync(join(defs, "a.css"), '@shortcut probe "p:4"; @safelist "probe";');
  writeFileSync(join(root, "page.html"), "<div></div>");
  writeFileSync(join(root, "index.css"), '@presets "standard"; @source "./defs/**/*.css"; @teacss;');
  const fallbacksBefore = fallbackCount();
  const session = await build({ cwd: root, patterns: ["page.html"], outFile: output, preflights: false, watch: true });
  const readOutput = () => {
    try {
      return readFileSync(output, "utf8");
    } catch {
      return "";
    }
  };
  try {
    for (let poll = 0; poll < 100 && !probeDeclares(readOutput(), "padding"); poll++) await Bun.sleep(20);
    expect(probeDeclares(readOutput(), "padding")).toBe(true);
    writeFileSync(join(defs, "a.css"), '@shortcut probe "m:2"; @safelist "probe";');
    for (let poll = 0; poll < 100 && !probeDeclares(readOutput(), "margin"); poll++) await Bun.sleep(20);
    expect(probeDeclares(readOutput(), "margin")).toBe(true);
    expect(probeDeclares(readOutput(), "padding")).toBe(false);
    expect(fallbackCount()).toEqual(fallbacksBefore);
  } finally {
    await session.dispose();
    rmSync(root, { recursive: true, force: true });
  }
});
