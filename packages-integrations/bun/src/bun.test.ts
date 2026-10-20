import { afterAll, afterEach, describe, expect, it, setDefaultTimeout, spyOn } from "bun:test";
import { AsyncLocalStorage } from "node:async_hooks";
import * as nativeFs from "node:fs";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import type { BuildConfig, BuildOutput, OnLoadArgs, OnLoadCallback, OnStartCallback, PluginBuilder, PluginConstraints } from "bun";
import { consola } from "consola";
import { captureLogs } from "../../../scripts/test-logs";
import { pluginTeacss, watchTeacssBuild } from "./index";

// Bun's CSS bundler merges equal rules, so `.probe` may sit inside a selector list.
const probeDeclares = (css: string, property: "padding" | "margin") => new RegExp(String.raw`\.probe(?![\w-])[^{}]*\{[^}]*\b${property}\b`).test(css);
const engineStats = () => ((globalThis as any)[Symbol.for("@teacss/engine/stats")] ??= { rust: 0, ts: 0, fallbacks: Object.create(null) }) as { fallbacks: Record<string, number> };
const fallbackCount = () => Object.values(engineStats().fallbacks).reduce((sum, count) => sum + count, 0);
const root = mkdtempSync(join(tmpdir(), "teacss-bun-"));
const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
// A component using TeaCSS classes, an entry that pulls in the virtual stylesheet
// and a hand-written `.css` with `@apply`.
writeFileSync(join(root, "App.tsx"), `export default () => <div class="p:4 bg-color:red-500" />;`);
writeFileSync(join(root, "styles.css"), `.btn { @apply p:4 m:2; }`);
writeFileSync(join(root, "entry.ts"), `import "virtual:teacss.css";\nimport "./styles.css";\n`);
mkdirSync(join(root, "storybook-static"));
writeFileSync(join(root, "storybook-static", "stale.tsx"), `<div class="d:grid" />;`);

afterAll(() => rmSync(root, { recursive: true, force: true }));

const cssFrom = async (out: Awaited<ReturnType<typeof Bun.build>>) => (await Promise.all(out.outputs.filter((o) => o.path.endsWith(".css")).map((o) => o.text()))).join("\n");

function requireBuildResult(session: Awaited<ReturnType<typeof watchTeacssBuild>>): BuildOutput {
  if (!session.result) throw new Error("Expected the watch session to have a successful build result");
  return session.result;
}

// How long to wait for a filesystem watch event, not an assertion about speed:
// native recursive watchers delay (and sometimes drop) notifications when the
// suite runs 12-way parallel, so this only bounds a hang. It is not below the
// 20s per-test timeout that used to cap every wait here, or a wait that runs
// long under load would start failing where it used to pass. Each wait arms the
// budget afresh, so the timeout clears the longest chain in the file — three —
// and a stuck watcher names the condition that never held instead of dying to
// an opaque kill.
const WATCH_BUDGET = 20_000;
setDefaultTimeout(65_000);

async function waitUntil(predicate: () => boolean, message: string) {
  const deadline = Bun.nanoseconds() + WATCH_BUDGET * 1e6;
  while (Bun.nanoseconds() < deadline) {
    if (predicate()) return;
    await Bun.sleep(20);
  }
  throw new Error(`Timed out after ${WATCH_BUDGET}ms waiting for ${message}`);
}

async function waitForBuildVersion(session: { version: number }, version: number) {
  await waitUntil(() => session.version >= version, `Bun watch build ${version}`);
}

async function waitFor(predicate: () => boolean, message: string) {
  await waitUntil(predicate, message);
}

// Native recursive watchers may drop a single notification under load. Rewrite
// the semantic target until its observable watch result arrives.
async function rewriteUntilObserved(path: string, contents: string, predicate: () => boolean | Promise<boolean>, message: string) {
  for (let attempt = 0; attempt < 50; attempt++) {
    writeFileSync(path, contents);
    for (let poll = 0; poll < 10; poll++) {
      if (await predicate()) return;
      await Bun.sleep(20);
    }
  }
  throw new Error(`Timed out waiting for ${message}`);
}

function fakeBuildOutput(success: boolean, inputs: string[] = []): BuildOutput {
  return {
    success,
    logs: [],
    outputs: [],
    metafile: {
      inputs: Object.fromEntries(inputs.map((input) => [input, { bytes: 1, imports: [] }])),
      outputs: {},
    },
  } as unknown as BuildOutput;
}

// A test that exceeds its timeout never reaches its own `finally`, so the stub
// must be restorable from outside it: one slow watcher test used to leave
// `Bun.build` replaced and fail every sibling that ran after it.
const installedBuildStubs: Array<() => void> = [];

function replaceBunBuild(build: (config: BuildConfig) => Promise<BuildOutput>) {
  const target = Bun as unknown as { build: typeof Bun.build };
  const original = target.build;
  target.build = build as typeof Bun.build;
  const restore = () => {
    const index = installedBuildStubs.indexOf(restore);
    if (index !== -1) installedBuildStubs.splice(index, 1);
    target.build = original;
  };
  installedBuildStubs.push(restore);
  return restore;
}

afterEach(() => {
  while (installedBuildStubs.length > 0) installedBuildStubs.at(-1)?.();
});

function hasBrandColor(css: string, shortHex: "#111" | "#222") {
  return new RegExp(`--color-brand-500:\\s*${shortHex}(?:${shortHex.slice(1)})?(?:;|})`).test(css);
}

function pluginHarness(root: string) {
  let start: OnStartCallback | undefined;
  let virtualLoad: OnLoadCallback | undefined;
  let cssLoad: OnLoadCallback | undefined;
  let builder: PluginBuilder;
  builder = {
    config: { entrypoints: [], plugins: [], root },
    onStart(callback: OnStartCallback) {
      start = callback;
      return builder;
    },
    onResolve() {
      return builder;
    },
    onLoad(constraints: PluginConstraints, callback: OnLoadCallback) {
      if (constraints.namespace === "teacss") virtualLoad = callback;
      else cssLoad = callback;
      return builder;
    },
  } as unknown as PluginBuilder;

  async function load(callback: OnLoadCallback | undefined, path: string, namespace: string) {
    if (!callback) throw new Error(`No onLoad hook registered for ${namespace}:${path}`);
    const args: OnLoadArgs = { path, namespace, loader: "css", defer: async () => {} };
    const result = await callback(args);
    if (!result || !("contents" in result) || typeof result.contents !== "string") throw new Error(`No string contents returned for ${namespace}:${path}`);
    return result.contents;
  }

  return {
    builder,
    async loadCss(path: string) {
      return await load(cssLoad, path, "file");
    },
    async loadVirtual() {
      return await load(virtualLoad, "teacss.css", "teacss");
    },
    async start() {
      if (start) await start();
    },
  };
}

describe("@teacss/bun plugin", () => {
  it("scans content, serves the virtual stylesheet, inlines @apply, and ignores generated output", async () => {
    const out = await Bun.build({
      entrypoints: [join(root, "entry.ts")],
      root,
      plugins: [pluginTeacss({ presets: [presetStandard()] })],
    });
    expect(out.success).toBe(true);

    const css = await cssFrom(out);
    expect(css).toContain("padding"); // p:4 (from App.tsx)
    expect(css).toContain("background-color"); // bg-color:red-500 (from App.tsx)
    expect(css).not.toContain("@apply"); // styles.css `.btn { @apply … }` was expanded
    expect(css).toContain(".btn"); // the rule survives, with declarations inlined
    expect(css).not.toContain(".d\\:grid"); // storybook-static output ignored by the default scan
  });

  it("ships on-demand @apply dependencies in CSS modules and removes them after replacement", async () => {
    const projectRoot = mkdtempSync(join(tmpdir(), "teacss-bun-apply-dependencies-"));
    const stylesheet = join(projectRoot, "component.css");
    writeFileSync(join(projectRoot, "entry.ts"), 'import "virtual:teacss.css"; import "./component.css";');
    const plugin = pluginTeacss({ presets: [presetStandard({ preflight: "on-demand" })], content: { filesystem: [] } });
    const runBuild = async (css: string) => {
      writeFileSync(stylesheet, css);
      const result = await Bun.build({ entrypoints: [join(projectRoot, "entry.ts")], root: projectRoot, plugins: [plugin] });
      expect(result.success).toEqual(true);
      return await cssFrom(result);
    };

    try {
      const first = await runBuild(".btn { @apply p:4 bg-color:red-500; }");
      expect(/--spacing\s*:/.test(first)).toEqual(true);
      expect(/--color-red-500\s*:/.test(first)).toEqual(true);
      expect(first.includes("var(--spacing)")).toEqual(true);
      expect(first.includes("var(--color-red-500)")).toEqual(true);
      expect(first.includes(".p\\:4")).toEqual(false);
      expect(first.includes(".bg-color\\:red-500")).toEqual(false);
      expect(first.includes("@apply")).toEqual(false);

      const replaced = await runBuild(".btn { @apply d:flex; }");
      expect(/display:\s*flex/.test(replaced)).toEqual(true);
      expect(replaced.includes("--spacing")).toEqual(false);
      expect(replaced.includes("--color-red-500")).toEqual(false);
      expect(replaced.includes(".d\\:flex")).toEqual(false);
    } finally {
      rmSync(projectRoot, { recursive: true, force: true });
    }
  });

  it("honors explicit @source globs inside default-ignored directories", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const projectRoot = mkdtempSync(join(base, "explicit-ignored-source-"));
    mkdirSync(join(projectRoot, "node_modules", "fixture"), { recursive: true });
    mkdirSync(join(projectRoot, "dist"), { recursive: true });
    mkdirSync(join(projectRoot, "build"), { recursive: true });
    mkdirSync(join(projectRoot, "storybook-static"), { recursive: true });
    writeFileSync(join(projectRoot, "entry.ts"), 'import "virtual:teacss.css";\n');
    writeFileSync(join(projectRoot, "index.css"), '@presets "@teacss/preset-standard";\n@source "./node_modules/fixture/**/*.html";\n@source "./dist/**/*.html";\n@source "./build/**/*.html";\n@source "./storybook-static/**/*.html";\n@teacss;\n');
    writeFileSync(join(projectRoot, "node_modules", "fixture", "content.html"), '<div class="p:1"></div>\n');
    writeFileSync(join(projectRoot, "dist", "content.html"), '<div class="m:2"></div>\n');
    writeFileSync(join(projectRoot, "build", "content.html"), '<div class="d:grid"></div>\n');
    writeFileSync(join(projectRoot, "storybook-static", "content.html"), '<div class="pos:absolute"></div>\n');

    try {
      const out = await Bun.build({
        entrypoints: [join(projectRoot, "entry.ts")],
        root: projectRoot,
        plugins: [pluginTeacss(join(projectRoot, "index.css"))],
      });
      const css = await cssFrom(out);

      expect(css.includes(".p\\:1")).toEqual(true);
      expect(css.includes(".m\\:2")).toEqual(true);
      expect(css.includes(".d\\:grid")).toEqual(true);
      expect(css.includes(".pos\\:absolute")).toEqual(true);
    } finally {
      rmSync(projectRoot, { recursive: true, force: true });
    }
  });

  it("passes scanned file ids to custom extractors", async () => {
    const out = await Bun.build({
      entrypoints: [join(root, "entry.ts")],
      root,
      plugins: [
        pluginTeacss({
          presets: [presetStandard()],
          content: { filesystem: ["**/*.tsx"] },
          extractors: [
            {
              name: "id-extractor",
              extract({ id }) {
                return id?.endsWith("App.tsx") ? ["source:matched"] : [];
              },
            },
          ],
          rules: [["source:matched", { color: "red" }]],
        }),
      ],
    });

    const css = await cssFrom(out);
    expect(css.includes(".source\\:matched")).toEqual(true);
  });

  it("resolves @source globs from a nested CSS-like entry directory", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const projectRoot = mkdtempSync(join(base, "nested-entry-source-"));
    const configRoot = join(projectRoot, "config");
    mkdirSync(join(configRoot, "content"), { recursive: true });
    mkdirSync(join(projectRoot, "content"), { recursive: true });
    writeFileSync(join(projectRoot, "entry.ts"), 'import "virtual:teacss.css";\n');
    const configEntry = join(configRoot, "entry.pcss");
    writeFileSync(configEntry, '@presets "@teacss/preset-standard";\n@source "./content/*.html";\n@teacss;\n');
    writeFileSync(join(configRoot, "content", "nested.html"), '<div class="p:4"></div>\n');
    writeFileSync(join(projectRoot, "content", "root.html"), '<div class="m:2"></div>\n');

    try {
      const out = await Bun.build({
        entrypoints: [join(projectRoot, "entry.ts")],
        root: projectRoot,
        plugins: [pluginTeacss(configEntry)],
      });
      const css = await cssFrom(out);

      expect(css.includes(".p\\:4")).toEqual(true);
      expect(css.includes(".m\\:2")).toEqual(false);
    } finally {
      rmSync(projectRoot, { recursive: true, force: true });
    }
  });

  it("reloads CSS entry config when a plugin instance is reused", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const configRoot = mkdtempSync(join(base, "config-reuse-"));
    const entry = join(configRoot, "index.css");
    writeFileSync(join(configRoot, "App.tsx"), 'export default () => <div class="bg-color:brand-500" />;');
    writeFileSync(join(configRoot, "entry.ts"), 'import "virtual:teacss.css";\n');
    writeFileSync(entry, '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
    const plugin = pluginTeacss();

    try {
      const first = await Bun.build({ entrypoints: [join(configRoot, "entry.ts")], root: configRoot, plugins: [plugin] });
      expect(hasBrandColor(await cssFrom(first), "#111")).toEqual(true);

      writeFileSync(entry, '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
      const second = await Bun.build({ entrypoints: [join(configRoot, "entry.ts")], root: configRoot, plugins: [plugin] });
      const css = await cssFrom(second);

      expect(hasBrandColor(css, "#222")).toEqual(true);
      expect(hasBrandColor(css, "#111")).toEqual(false);
    } finally {
      rmSync(configRoot, { recursive: true, force: true });
    }
  });

  it("isolates concurrent setups of the same plugin instance", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const rootA = mkdtempSync(join(base, "concurrent-a-"));
    const rootB = mkdtempSync(join(base, "concurrent-b-"));
    writeFileSync(join(rootA, "App.tsx"), '<div class="bg-color:brand-500" />\n');
    writeFileSync(join(rootA, "index.css"), '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
    writeFileSync(join(rootB, "App.tsx"), '<div class="bg-color:brand-500" />\n');
    writeFileSync(join(rootB, "index.css"), '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
    const plugin = pluginTeacss();
    const buildA = pluginHarness(rootA);
    const buildB = pluginHarness(rootB);

    try {
      await Promise.all([plugin.setup(buildA.builder), plugin.setup(buildB.builder)]);
      await Promise.all([buildA.start(), buildB.start()]);
      const [cssA, cssB] = await Promise.all([buildA.loadVirtual(), buildB.loadVirtual()]);

      expect(hasBrandColor(cssA, "#111")).toEqual(true);
      expect(hasBrandColor(cssA, "#222")).toEqual(false);
      expect(hasBrandColor(cssB, "#222")).toEqual(true);
      expect(hasBrandColor(cssB, "#111")).toEqual(false);
    } finally {
      rmSync(rootA, { recursive: true, force: true });
      rmSync(rootB, { recursive: true, force: true });
    }
  });

  it("reloads CSS entry config before an incremental rebuild", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const rebuildRoot = mkdtempSync(join(base, "config-rebuild-"));
    const entry = join(rebuildRoot, "index.css");
    writeFileSync(join(rebuildRoot, "App.tsx"), '<div class="bg-color:brand-500" />\n');
    writeFileSync(entry, '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
    const plugin = pluginTeacss();
    const build = pluginHarness(rebuildRoot);

    try {
      await plugin.setup(build.builder);
      await build.start();
      const first = await build.loadVirtual();
      expect(hasBrandColor(first, "#111")).toEqual(true);

      writeFileSync(entry, '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
      await build.start();
      const second = await build.loadVirtual();

      expect(hasBrandColor(second, "#222")).toEqual(true);
      expect(hasBrandColor(second, "#111")).toEqual(false);
    } finally {
      rmSync(rebuildRoot, { recursive: true, force: true });
    }
  });

  it("releases stateful transformer modules before an incremental rebuild", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const rebuildRoot = mkdtempSync(join(base, "stateful-rebuild-"));
    const stylesheet = join(rebuildRoot, "state.css");
    writeFileSync(stylesheet, ".state { color: red; }\n");
    const activeModules = new Set<string>();
    const removedModules: string[] = [];
    const plugin = pluginTeacss({
      transformers: [
        {
          name: "stateful-test",
          idFilter: (id) => id.endsWith(".css"),
          transform(_code, id) {
            activeModules.add(id);
          },
          onModuleRemoved(id) {
            activeModules.delete(id);
            removedModules.push(id);
          },
        },
      ],
    });
    const build = pluginHarness(rebuildRoot);

    try {
      await plugin.setup(build.builder);
      await build.start();
      await build.loadCss(stylesheet);
      expect(activeModules.has(stylesheet)).toEqual(true);

      await build.start();

      expect(activeModules.has(stylesheet)).toEqual(false);
      expect(removedModules).toEqual([stylesheet]);
    } finally {
      rmSync(rebuildRoot, { recursive: true, force: true });
    }
  });

  it("waits for an older async transform before starting the next rebuild", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const rebuildRoot = mkdtempSync(join(base, "async-rebuild-"));
    const stylesheet = join(rebuildRoot, "state.css");
    writeFileSync(stylesheet, ".old { color: red; }\n");
    let markStarted!: () => void;
    let resume!: () => void;
    const started = new Promise<void>((resolve) => {
      markStarted = resolve;
    });
    const paused = new Promise<void>((resolve) => {
      resume = resolve;
    });
    let markNewStarted!: () => void;
    const newStarted = new Promise<void>((resolve) => {
      markNewStarted = resolve;
    });
    let activeCode = "";
    const plugin = pluginTeacss({
      transformers: [
        {
          name: "async-stateful-test",
          idFilter: (id) => id.endsWith(".css"),
          async transform(code) {
            const next = code.toString();
            if (next.includes(".old")) {
              markStarted();
              await paused;
            }
            if (next.includes(".new")) markNewStarted();
            activeCode = next;
          },
          onModuleRemoved() {
            activeCode = "";
          },
        },
      ],
    });
    const build = pluginHarness(rebuildRoot);

    try {
      await plugin.setup(build.builder);
      await build.start();
      const oldLoad = build.loadCss(stylesheet);
      await started;

      const rebuild = build.start();
      writeFileSync(stylesheet, ".new { color: blue; }\n");
      const newLoad = rebuild.then(() => build.loadCss(stylesheet));
      const rescue = setTimeout(resume, 20);
      await newStarted;
      clearTimeout(rescue);
      resume();
      await Promise.all([oldLoad, newLoad]);

      expect(activeCode.includes(".new")).toEqual(true);
      expect(activeCode.includes(".old")).toEqual(false);
    } finally {
      rmSync(rebuildRoot, { recursive: true, force: true });
    }
  });

  it("reports unreadable scanned files instead of treating them as empty", async () => {
    const source = join(root, "blocked.tea");
    writeFileSync(source, '<div class="p:4" />\n');
    chmodSync(source, 0);

    try {
      await expect(
        Bun.build({
          entrypoints: [join(root, "entry.ts")],
          root,
          plugins: [
            pluginTeacss({
              presets: [presetStandard()],
              content: { filesystem: ["blocked.tea"] },
            }),
          ],
        }),
      ).rejects.toThrow();
    } finally {
      chmodSync(source, 0o600);
      rmSync(source, { force: true });
    }
  });
});

describe("@teacss/bun watchTeacssBuild", () => {
  it("keeps the last successful build state when throw:false returns an unsuccessful result", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-failure-"));
    const source = join(watchRoot, "src", "content.tsx");
    const oldInput = join(mkdtempSync(join(tmpdir(), "teacss-bun-old-input-")), "entry.ts");
    const failedInput = join(mkdtempSync(join(tmpdir(), "teacss-bun-failed-input-")), "entry.ts");
    mkdirSync(join(watchRoot, "src"));
    writeFileSync(source, '<div class="p:4" />\n');
    writeFileSync(oldInput, "export {};\n");
    writeFileSync(failedInput, "export {};\n");

    const failed = fakeBuildOutput(false, [failedInput]);
    const successful = fakeBuildOutput(true, [oldInput]);
    const builds: BuildOutput[] = [];
    const errors: unknown[] = [];
    let buildCalls = 0;
    const restoreBuild = replaceBunBuild(async () => {
      buildCalls++;
      return buildCalls === 2 || buildCalls === 3 ? failed : successful;
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        { entrypoints: [oldInput], root: watchRoot, throw: false },
        {
          configOrPath: { content: { filesystem: ["src/**/*.tsx"] } },
          debounce: 5,
          onBuild: (result) => {
            builds.push(result);
          },
          onError: (error) => {
            errors.push(error);
          },
        },
      );
      const initialResult = session.result;

      writeFileSync(source, '<div class="m:2" />\n');
      await waitFor(() => errors.length >= 1, "an unsuccessful rebuild");
      const failedVersion = session.version;
      const failedResult = session.result;
      const failedError = session.error;

      writeFileSync(failedInput, "export const attempted = true;\n");
      await waitFor(() => errors.length >= 2, "the failed-attempt input rebuild");
      await rewriteUntilObserved(oldInput, "export const recovered = true;\n", () => session != null && session.version >= 2, "the rebuild that recovers from a failed attempt");

      expect(initialResult).toEqual(successful);
      expect(failedVersion).toEqual(1);
      expect(failedResult).toEqual(successful);
      expect(failedError).toEqual(failed);
      expect(session.result).toEqual(successful);
      expect(session.error).toEqual(undefined);
      // Rewriting until the event lands can have two writes observed, so the
      // contract is that every build after the failures succeeded, not that
      // exactly two arrived.
      expect(builds.length).toBeGreaterThanOrEqual(2);
      expect(builds.filter((build) => build !== successful)).toEqual([]);
      expect(errors).toEqual([failed, failed]);
    } finally {
      await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
      rmSync(join(oldInput, ".."), { recursive: true, force: true });
      rmSync(join(failedInput, ".."), { recursive: true, force: true });
    }
  });

  it("returns an active session when the initial throw:false build is unsuccessful", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-initial-failure-"));
    const source = join(watchRoot, "content.html");
    writeFileSync(source, '<div class="p:4"></div>\n');

    const failed = fakeBuildOutput(false);
    const successful = fakeBuildOutput(true);
    const builds: BuildOutput[] = [];
    const errors: unknown[] = [];
    let buildCalls = 0;
    const restoreBuild = replaceBunBuild(async () => {
      buildCalls++;
      return buildCalls === 1 ? failed : successful;
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        { entrypoints: [source], root: watchRoot, throw: false },
        {
          configOrPath: { content: { filesystem: ["*.html"] } },
          debounce: 5,
          onBuild: (result) => {
            builds.push(result);
          },
          onError: (error) => {
            errors.push(error);
          },
        },
      );

      expect(session.result).toEqual(undefined);
      expect(session.version).toEqual(0);
      expect(session.error).toEqual(failed);
      expect(builds).toEqual([]);
      expect(errors).toEqual([failed]);

      await rewriteUntilObserved(source, '<div class="m:2"></div>\n', () => session != null && session.version >= 1, "the rebuild after a failed initial build");
      expect(session.result).toEqual(successful);
      expect(session.error).toEqual(undefined);
      // Rewriting until the event lands can have two writes observed, so the
      // contract is that every reported build is the successful one, not that
      // exactly one arrives.
      expect(builds.length).toBeGreaterThanOrEqual(1);
      expect(builds.filter((build) => build !== successful)).toEqual([]);
    } finally {
      await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("returns an active session when initial config loading fails", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-initial-config-failure-"));
    const entry = join(watchRoot, "index.css");
    const missingPreset = join(watchRoot, "missing.mjs");
    writeFileSync(join(watchRoot, "entry.ts"), 'import "virtual:teacss.css";\n');
    writeFileSync(join(watchRoot, "content.html"), '<div class="brand:rule"></div>\n');
    writeFileSync(entry, '@presets "./missing.mjs";\n@source "./content.html";\n@teacss;\n');

    const successful = fakeBuildOutput(true);
    let buildCalls = 0;
    const restoreBuild = replaceBunBuild(async () => {
      buildCalls++;
      return successful;
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        {
          entrypoints: [join(watchRoot, "entry.ts")],
          root: watchRoot,
        },
        { configOrPath: entry, debounce: 5 },
      );

      expect(session.result).toEqual(undefined);
      expect(session.version).toEqual(0);
      expect(session.error instanceof Error).toEqual(true);
      expect(buildCalls).toEqual(0);

      // Creating the missing preset is a single notification, and a native
      // recursive watcher may drop it under load — rewrite until the rebuild
      // is observable, like the config-graph recovery test below.
      await rewriteUntilObserved(missingPreset, 'export default { name: "recovered", rules: [] };\n', () => session != null && session.version >= 1, "the recovered preset rebuild");
      expect(session.result).toEqual(successful);
      expect(session.error).toEqual(undefined);
    } finally {
      await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("rebuilds when a source changes during the initial Bun build", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-initial-race-"));
    const source = join(watchRoot, "content.html");
    writeFileSync(source, "old\n");

    const builtSources: string[] = [];
    let buildCalls = 0;
    const restoreBuild = replaceBunBuild(async () => {
      buildCalls++;
      builtSources.push(readFileSync(source, "utf8"));
      if (buildCalls === 1) writeFileSync(source, "new\n");
      return fakeBuildOutput(true);
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        { entrypoints: [source], root: watchRoot },
        {
          configOrPath: { content: { filesystem: ["*.html"] } },
          debounce: 5,
        },
      );

      // `fs.watch` may deliver duplicate or delayed notifications, so require
      // the stabilizing rebuild without constraining the total build count.
      await waitForBuildVersion(session, 2);
      expect(builtSources.slice(0, 2)).toEqual(["old\n", "new\n"]);
    } finally {
      await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("rebuilds after a module input is discovered outside the active watch roots", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-module-race-"));
    const externalRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-external-input-"));
    const entry = join(watchRoot, "entry.ts");
    const dependency = join(externalRoot, "dependency.ts");
    writeFileSync(entry, "export {};\n");
    writeFileSync(dependency, "old\n");

    const builtSources: string[] = [];
    let buildCalls = 0;
    const restoreBuild = replaceBunBuild(async () => {
      buildCalls++;
      builtSources.push(readFileSync(dependency, "utf8"));
      if (buildCalls === 1) writeFileSync(dependency, "new\n");
      return fakeBuildOutput(true, [dependency]);
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        { entrypoints: [entry], root: watchRoot },
        {
          configOrPath: { content: { filesystem: [] } },
          debounce: 5,
        },
      );

      await waitForBuildVersion(session, 2);
      // A delayed filesystem notification may conservatively schedule one
      // more stabilization build after the external input becomes watched.
      expect(builtSources.slice(0, 2)).toEqual(["old\n", "new\n"]);
    } finally {
      await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
      rmSync(externalRoot, { recursive: true, force: true });
    }
  });

  it("does not repeatedly rebuild for an unrelated artifact written inside a watched root", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-artifact-"));
    const source = join(watchRoot, "entry.ts");
    const artifact = join(watchRoot, "artifact.txt");
    writeFileSync(source, "export {};\n");

    let buildCalls = 0;
    const restoreBuild = replaceBunBuild(async () => {
      buildCalls++;
      writeFileSync(artifact, `${buildCalls}\n`);
      await Bun.sleep(50);
      return fakeBuildOutput(true);
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        { entrypoints: [source], root: watchRoot },
        {
          configOrPath: { content: { filesystem: [] } },
          debounce: 5,
        },
      );

      await Bun.sleep(180);
      const settledBuildCalls = buildCalls;
      await Bun.sleep(120);

      expect(settledBuildCalls <= 2).toEqual(true);
      expect(buildCalls).toEqual(settledBuildCalls);
      expect(session.version).toEqual(settledBuildCalls);
    } finally {
      await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("isolates synchronous and asynchronous callback failures from build state", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-callbacks-"));
    const source = join(watchRoot, "content.html");
    writeFileSync(source, '<div class="p:4"></div>\n');

    // The content decides each build's outcome, so a rewrite or a stabilization
    // build repeats an outcome instead of shifting later ones.
    const failing = ['class="m:2"', 'class="d:grid"'];
    let failedBuilds = 0;
    let buildCallbackCalls = 0;
    let errorCallbackCalls = 0;
    const restoreBuild = replaceBunBuild(async () => {
      const content = readFileSync(source, "utf8");
      const success = !failing.some((token) => content.includes(token));
      if (!success) failedBuilds++;
      return fakeBuildOutput(success);
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    const originalConsoleError = console.error;
    console.error = () => {};
    try {
      session = await watchTeacssBuild(
        { entrypoints: [source], root: watchRoot, throw: false },
        {
          configOrPath: { content: { filesystem: ["*.html"] } },
          debounce: 5,
          onBuild: () => {
            buildCallbackCalls++;
            if (buildCallbackCalls === 1) throw new Error("sync onBuild");
            return Promise.reject(new Error("async onBuild"));
          },
          onError: () => {
            errorCallbackCalls++;
            if (errorCallbackCalls === 1) throw new Error("sync onError");
            return Promise.reject(new Error("async onError"));
          },
        },
      );

      expect(session.version).toEqual(1);
      expect(session.error).toEqual(undefined);

      const active = session;
      await rewriteUntilObserved(source, '<div class="m:2"></div>\n', () => errorCallbackCalls >= 1, "the first unsuccessful callback build");
      await rewriteUntilObserved(source, '<div class="d:grid"></div>\n', () => errorCallbackCalls >= 2, "the second unsuccessful callback build");
      await rewriteUntilObserved(source, '<div class="d:flex"></div>\n', () => active.version >= 2, "the recovered build");
      await waitFor(() => errorCallbackCalls === failedBuilds && buildCallbackCalls === active.version, "the callbacks of the last build");

      expect(session.error).toEqual(undefined);
      expect(errorCallbackCalls).toEqual(failedBuilds);
      expect(buildCallbackCalls).toEqual(session.version);
    } finally {
      await session?.dispose();
      console.error = originalConsoleError;
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("drains an in-flight error callback before dispose resolves", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-dispose-callback-"));
    const source = join(watchRoot, "content.html");
    writeFileSync(source, '<div class="p:4"></div>\n');

    const buildError = new Error("rebuild failed");
    let buildCalls = 0;
    let callbackStarted = false;
    let callbackError: unknown;
    let releaseCallback: (() => void) | undefined;
    const callbackPending = new Promise<void>((resolveCallback) => {
      releaseCallback = resolveCallback;
    });
    const restoreBuild = replaceBunBuild(async () => {
      buildCalls++;
      if (buildCalls >= 2) throw buildError;
      return fakeBuildOutput(true);
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        { entrypoints: [source], root: watchRoot },
        {
          configOrPath: { content: { filesystem: ["*.html"] } },
          debounce: 5,
          onError: (error) => {
            callbackStarted = true;
            callbackError = error;
            return callbackPending;
          },
        },
      );

      await rewriteUntilObserved(source, '<div class="m:2"></div>\n', () => callbackStarted, "the in-flight error callback");

      let firstDisposed = false;
      let secondDisposed = false;
      const firstDisposal = session.dispose().then(() => {
        firstDisposed = true;
      });
      const secondDisposal = session.dispose().then(() => {
        secondDisposed = true;
      });
      await Bun.sleep(20);
      expect(firstDisposed).toEqual(false);
      expect(secondDisposed).toEqual(false);
      expect(callbackError).toEqual(buildError);
      expect(session.error).toEqual(callbackError);

      releaseCallback?.();
      await Promise.all([firstDisposal, secondDisposal]);
      expect(firstDisposed).toEqual(true);
      expect(secondDisposed).toEqual(true);
    } finally {
      releaseCallback?.();
      await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("allows an async onBuild callback to await disposal without waiting on itself", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-build-callback-dispose-"));
    const source = join(watchRoot, "content.html");
    writeFileSync(source, '<div class="p:4"></div>\n');

    let buildCallbackCalls = 0;
    let callbackDisposeStarted = false;
    let callbackDisposed = false;
    const restoreBuild = replaceBunBuild(async () => fakeBuildOutput(true));

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        { entrypoints: [source], root: watchRoot },
        {
          configOrPath: { content: { filesystem: ["*.html"] } },
          debounce: 5,
          onBuild: async () => {
            buildCallbackCalls++;
            if (buildCallbackCalls === 1) return;
            await Promise.resolve();
            callbackDisposeStarted = true;
            if (!session) throw new Error("Expected the watch session before the rebuild callback");
            await session.dispose();
            callbackDisposed = true;
          },
        },
      );

      await rewriteUntilObserved(source, '<div class="m:2"></div>\n', () => callbackDisposeStarted, "the onBuild callback disposal");
      await waitFor(() => callbackDisposed, "the onBuild callback to finish disposal");

      expect(session.version).toEqual(2);
      expect(buildCallbackCalls).toEqual(2);
      expect(callbackDisposed).toEqual(true);
    } finally {
      if (callbackDisposed) await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("keeps external disposal waiting when an async onError callback also disposes", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-error-callback-dispose-"));
    const source = join(watchRoot, "content.html");
    writeFileSync(source, '<div class="p:4"></div>\n');

    const buildError = new Error("rebuild failed");
    let buildCalls = 0;
    let callbackStarted = false;
    let callbackDisposeStarted = false;
    let callbackDisposed = false;
    let externalDisposed = false;
    let releaseCallback: (() => void) | undefined;
    const callbackPending = new Promise<void>((resolveCallback) => {
      releaseCallback = resolveCallback;
    });
    const restoreBuild = replaceBunBuild(async () => {
      buildCalls++;
      if (buildCalls >= 2) throw buildError;
      return fakeBuildOutput(true);
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        { entrypoints: [source], root: watchRoot },
        {
          configOrPath: { content: { filesystem: ["*.html"] } },
          debounce: 5,
          onError: async () => {
            callbackStarted = true;
            await callbackPending;
            callbackDisposeStarted = true;
            if (!session) throw new Error("Expected the watch session before the error callback");
            await session.dispose();
            callbackDisposed = true;
          },
        },
      );

      await rewriteUntilObserved(source, '<div class="m:2"></div>\n', () => callbackStarted, "the in-flight onError callback");
      const externalDisposal = session.dispose().then(() => {
        externalDisposed = true;
      });
      releaseCallback?.();

      await waitFor(() => callbackDisposeStarted, "the onError callback disposal");
      await waitFor(() => callbackDisposed && externalDisposed, "the callback and external disposals");
      await externalDisposal;

      expect(session.error).toEqual(buildError);
      expect(callbackDisposed).toEqual(true);
      expect(externalDisposed).toEqual(true);
    } finally {
      releaseCallback?.();
      if (callbackDisposed && externalDisposed) await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("does not commit an in-flight build after dispose starts", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-dispose-build-"));
    const source = join(watchRoot, "content.html");
    writeFileSync(source, '<div class="p:4"></div>\n');

    const initial = fakeBuildOutput(true);
    const inFlight = fakeBuildOutput(true);
    const builds: BuildOutput[] = [];
    let buildCalls = 0;
    let releaseBuild: (() => void) | undefined;
    const buildPending = new Promise<void>((resolveBuild) => {
      releaseBuild = resolveBuild;
    });
    const restoreBuild = replaceBunBuild(async () => {
      buildCalls++;
      if (buildCalls === 1) return initial;
      await buildPending;
      return inFlight;
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        { entrypoints: [source], root: watchRoot },
        {
          configOrPath: { content: { filesystem: ["*.html"] } },
          debounce: 5,
          onBuild: (result) => {
            builds.push(result);
          },
        },
      );

      await rewriteUntilObserved(source, '<div class="m:2"></div>\n', () => buildCalls >= 2, "the in-flight build");
      const disposal = session.dispose();
      releaseBuild?.();
      await disposal;

      expect(session.result).toEqual(initial);
      expect(session.version).toEqual(1);
      expect(builds).toEqual([initial]);
    } finally {
      releaseBuild?.();
      await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("rebuilds entrypoints when a successful Bun result has no metafile", async () => {
    const watchRoot = mkdtempSync(join(tmpdir(), "teacss-bun-watch-no-metafile-"));
    const entryDirectory = join(watchRoot, "entry");
    const sourceDirectory = join(watchRoot, "content");
    const entry = join(entryDirectory, "entry.ts");
    mkdirSync(entryDirectory);
    mkdirSync(sourceDirectory);
    writeFileSync(entry, "export {};\n");
    writeFileSync(join(sourceDirectory, "content.html"), '<div class="p:4"></div>\n');

    const successful = fakeBuildOutput(true);
    delete successful.metafile;
    const builtEntries: string[] = [];
    const restoreBuild = replaceBunBuild(async () => {
      builtEntries.push(readFileSync(entry, "utf8"));
      return successful;
    });

    let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
    try {
      session = await watchTeacssBuild(
        { entrypoints: [entry], root: watchRoot },
        {
          configOrPath: { content: { filesystem: ["content/*.html"] } },
          debounce: 5,
        },
      );

      await Bun.sleep(20);
      writeFileSync(entry, "export const changed = true;\n");
      await waitForBuildVersion(session, 2);
      // `fs.watch` may deliver duplicate or delayed notifications, so a
      // stabilization rebuild of the unchanged content can land between the
      // initial build and the one that sees the edit. Verify the required
      // rebuild input without constraining build order or count.
      expect(builtEntries[0]).toEqual("export {};\n");
      await waitFor(() => builtEntries.includes("export const changed = true;\n"), "the edited entrypoint rebuild");
    } finally {
      await session?.dispose();
      restoreBuild();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("rebuilds for graph-external @source files and prunes old source roots", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const watchRoot = mkdtempSync(join(base, "watch-source-"));
    const firstDirectory = join(watchRoot, "first");
    const secondDirectory = join(watchRoot, "second");
    const entry = join(watchRoot, "index.css");
    mkdirSync(firstDirectory);
    mkdirSync(secondDirectory);
    writeFileSync(join(watchRoot, "entry.ts"), 'import "virtual:teacss.css";\n');
    writeFileSync(join(firstDirectory, "content.tsx"), '<div class="p:4" />\n');
    writeFileSync(join(secondDirectory, "content.tsx"), '<div class="m:2" />\n');
    writeFileSync(entry, '@presets "@teacss/preset-standard";\n@source "./first/**/*.tsx";\n@teacss;\n');

    const session = await watchTeacssBuild(
      {
        entrypoints: [join(watchRoot, "entry.ts")],
        outdir: join(watchRoot, "dist"),
        root: watchRoot,
      },
      { configOrPath: entry, debounce: 10 },
    );

    try {
      expect((await cssFrom(requireBuildResult(session))).includes("padding:")).toEqual(true);

      writeFileSync(entry, '@presets "@teacss/preset-standard";\n@source "./second/**/*.tsx";\n@teacss;\n');
      await waitForBuildVersion(session, 2);
      expect((await cssFrom(requireBuildResult(session))).includes("margin:")).toEqual(true);

      // Version arithmetic is not load-stable here: a watcher event landing
      // mid-build forces a stabilization rebuild that bumps `version` with no
      // input change, arbitrarily late under contention. Prove pruning by
      // content instead: after probing the dropped root, force a rebuild via a
      // watched-root sentinel and assert the probe stayed invisible to it.
      writeFileSync(join(firstDirectory, "content.tsx"), '<div class="d:grid" />\n');
      await rewriteUntilObserved(join(secondDirectory, "sentinel.tsx"), '<div class="user-select:none" />\n', async () => (await cssFrom(requireBuildResult(session))).includes("user-select:"), "the watched-root sentinel rebuild");
      const prunedCss = await cssFrom(requireBuildResult(session));
      expect(prunedCss.includes("user-select:")).toEqual(true);
      expect(prunedCss.includes("grid")).toEqual(false);
    } finally {
      await session.dispose();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("discovers a CSS entry created after watch startup", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const watchRoot = mkdtempSync(join(base, "watch-entry-discovery-"));
    const entry = join(watchRoot, "index.css");
    writeFileSync(join(watchRoot, "entry.ts"), 'import "virtual:teacss.css";\n');
    writeFileSync(join(watchRoot, "content.html"), '<div class="p:4"></div>\n');

    const session = await watchTeacssBuild(
      {
        entrypoints: [join(watchRoot, "entry.ts")],
        root: watchRoot,
      },
      { debounce: 10 },
    );

    try {
      await Bun.sleep(150);
      const stableVersion = session.version;
      expect((await cssFrom(requireBuildResult(session))).includes(".p\\:4")).toEqual(false);

      writeFileSync(entry, '@presets "@teacss/preset-standard";\n@source "./content.html";\n@teacss;\n');
      await waitForBuildVersion(session, stableVersion + 1);

      expect((await cssFrom(requireBuildResult(session))).includes(".p\\:4")).toEqual(true);
    } finally {
      await session.dispose();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("loads an explicit CSS entry created after watch startup", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const watchRoot = mkdtempSync(join(base, "watch-explicit-entry-"));
    const entry = join(watchRoot, "custom.css");
    writeFileSync(join(watchRoot, "entry.ts"), 'import "virtual:teacss.css";\n');
    writeFileSync(join(watchRoot, "content.html"), '<div class="p:4"></div>\n');

    const session = await watchTeacssBuild(
      {
        entrypoints: [join(watchRoot, "entry.ts")],
        root: watchRoot,
      },
      { configOrPath: entry, debounce: 10 },
    );

    try {
      await Bun.sleep(150);
      const stableVersion = session.version;
      expect((await cssFrom(requireBuildResult(session))).includes(".p\\:4")).toEqual(false);

      writeFileSync(entry, '@presets "@teacss/preset-standard";\n@source "./content.html";\n@teacss;\n');
      await waitForBuildVersion(session, stableVersion + 1);

      expect((await cssFrom(requireBuildResult(session))).includes(".p\\:4")).toEqual(true);
    } finally {
      await session.dispose();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("watches an explicit @source inside a default-ignored directory", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const watchRoot = mkdtempSync(join(base, "watch-explicit-ignored-source-"));
    const sourceDirectory = join(watchRoot, "node_modules", "fixture");
    const source = join(sourceDirectory, "content.html");
    const entry = join(watchRoot, "index.css");
    mkdirSync(sourceDirectory, { recursive: true });
    writeFileSync(join(watchRoot, "entry.ts"), 'import "virtual:teacss.css";\n');
    writeFileSync(source, '<div class="p:4"></div>\n');
    writeFileSync(entry, '@presets "@teacss/preset-standard";\n@source "./node_modules/fixture/**/*.html";\n@teacss;\n');

    const session = await watchTeacssBuild(
      {
        entrypoints: [join(watchRoot, "entry.ts")],
        outdir: join(watchRoot, "dist"),
        root: watchRoot,
      },
      { configOrPath: entry, debounce: 10 },
    );

    try {
      expect((await cssFrom(requireBuildResult(session))).includes(".p\\:4")).toEqual(true);

      writeFileSync(source, '<div class="m:2"></div>\n');
      await waitForBuildVersion(session, 2);
      const css = await cssFrom(requireBuildResult(session));
      expect(css.includes(".m\\:2")).toEqual(true);
      expect(css.includes(".p\\:4")).toEqual(false);
    } finally {
      await session.dispose();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });

  it("keeps watching and recovers after a config graph failure", async () => {
    const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const watchRoot = mkdtempSync(join(base, "watch-recovery-"));
    const entry = join(watchRoot, "index.css");
    const buildEntry = join(watchRoot, "entry.ts");
    const missingPreset = join(watchRoot, "missing.mjs");
    const failedEntryContents = '@presets "./missing.mjs";\n@source "./content.html";\n@teacss;\n';
    const recoveredPresetContents = 'export default { name: "recovered", rules: [["brand:rule", { color: "blue" }]] };\n';
    writeFileSync(buildEntry, 'import "virtual:teacss.css";\n');
    writeFileSync(join(watchRoot, "content.html"), '<div class="brand:rule"></div>\n');
    writeFileSync(join(watchRoot, "initial.mjs"), 'export default { name: "initial", rules: [["brand:rule", { color: "red" }]] };\n');
    writeFileSync(entry, '@presets "./initial.mjs";\n@source "./content.html";\n@teacss;\n');

    const session = await watchTeacssBuild(
      {
        entrypoints: [buildEntry],
        outdir: join(watchRoot, "dist"),
        root: watchRoot,
      },
      { configOrPath: entry, debounce: 10 },
    );

    try {
      expect((await cssFrom(requireBuildResult(session))).includes("color: red")).toEqual(true);
      const initialVersion = session.version;

      await rewriteUntilObserved(entry, failedEntryContents, () => reportError.mock.calls.length >= 1 && session.version > initialVersion, "the config graph failure");
      const failedVersion = session.version;

      // A watcher event can double-fire under load, re-reporting the same
      // failing build; the contract is that every report is the config-graph
      // failure, not that it is reported exactly once.
      expect(reportError.mock.calls.length).toBeGreaterThanOrEqual(1);
      expect(session.error).toEqual(undefined);
      expect((await cssFrom(requireBuildResult(session))).includes("color: red")).toEqual(true);

      await rewriteUntilObserved(missingPreset, recoveredPresetContents, async () => session.version > failedVersion && (await cssFrom(requireBuildResult(session))).includes("color: #00f"), "the config graph recovery");

      const recoveredCss = await cssFrom(requireBuildResult(session));
      expect(recoveredCss.includes("color: #00f")).toEqual(true);
      expect(recoveredCss.includes("color: red")).toEqual(false);
      expect(reportError.mock.calls.length).toBeGreaterThanOrEqual(1);
      for (const call of reportError.mock.calls) {
        expect(call[0]).toEqual("[@teacss/config] Error resolving config from the CSS entry:");
        expect(call[1] instanceof Error).toEqual(true);
      }
    } finally {
      await session.dispose();
      reportError.mockRestore();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  }, 25_000);

  it("rebuilds for a Standard-only declaration change", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const watchRoot = mkdtempSync(join(base, "watch-standard-decl-"));
    const defs = join(watchRoot, "defs");
    const entry = join(watchRoot, "index.css");
    mkdirSync(defs);
    writeFileSync(join(watchRoot, "entry.ts"), 'import "virtual:teacss.css";\n');
    writeFileSync(join(defs, "a.css"), '@shortcut probe "p:4"; @safelist "probe";');
    writeFileSync(entry, '@presets "standard"; @source "./defs/**/*.css"; @teacss;');
    const fallbacksBefore = fallbackCount();
    const session = await watchTeacssBuild({ entrypoints: [join(watchRoot, "entry.ts")], outdir: join(watchRoot, "dist"), root: watchRoot }, { configOrPath: entry, debounce: 10 });
    try {
      expect(session.version).toEqual(1);
      expect(probeDeclares(await cssFrom(requireBuildResult(session)), "padding")).toEqual(true);
      writeFileSync(join(defs, "a.css"), '@shortcut probe "m:2"; @safelist "probe";');
      await waitForBuildVersion(session, 2);
      const css = await cssFrom(requireBuildResult(session));
      expect(probeDeclares(css, "margin")).toEqual(true);
      expect(probeDeclares(css, "padding")).toEqual(false);
      expect(fallbackCount()).toEqual(fallbacksBefore);
    } finally {
      await session.dispose();
      rmSync(watchRoot, { recursive: true, force: true });
    }
  });
});

it("builds and watches external absolute sources outside the CSS entry root", async () => {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const local = mkdtempSync(join(base, "absolute-source-"));
  const external = mkdtempSync(join(tmpdir(), "teacss-bun-external-"));
  const entry = join(local, "index.css");
  const content = join(external, "content.html");
  writeFileSync(join(local, "entry.ts"), 'import "virtual:teacss.css";');
  writeFileSync(content, '<div class="p:4"></div>');
  writeFileSync(entry, `@presets "standard"; @source "${external}/*.html"; @teacss;`);
  let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
  try {
    session = await watchTeacssBuild({ entrypoints: [join(local, "entry.ts")], root: local, outdir: join(local, "dist") }, { configOrPath: entry, debounce: 10 });
    expect(await cssFrom(requireBuildResult(session))).toContain(".p\\:4");
    const active = session;
    await rewriteUntilObserved(content, '<div class="m:2"></div>', async () => (await cssFrom(requireBuildResult(active))).includes(".m\\:2"), "external absolute source rebuild");
    const css = await cssFrom(requireBuildResult(session));
    expect(css).toContain(".m\\:2");
    expect(css).not.toContain(".p\\:4");
  } finally {
    await session?.dispose();
    rmSync(local, { recursive: true, force: true });
    rmSync(external, { recursive: true, force: true });
  }
}, 5000);

it("settles a source declaration created during initial config resolution", async () => {
  const local = mkdtempSync(join(root, "source-race-"));
  const external = mkdtempSync(join(tmpdir(), "teacss-bun-race-"));
  const file = join(external, "defs.css");
  const entry = join(local, "index.css");
  writeFileSync(entry, `@source "${external}/**/*.css"; @teacss;`);
  writeFileSync(join(local, "entry.ts"), 'import "virtual:teacss.css";');
  let mutated = false;
  const session = await watchTeacssBuild(
    { entrypoints: [join(local, "entry.ts")], root: local },
    {
      configOrPath: entry,
      debounce: 10,
      defaults: {
        presets: [presetStandard()],
        async configResolved(config) {
          if (mutated || !config.content?.filesystem?.length) return;
          mutated = true;
          writeFileSync(file, '@shortcut initial-probe "w:[117px]"; @safelist "initial-probe";');
        },
      },
    },
  );
  try {
    let css = "";
    for (let poll = 0; poll < 100; poll++) {
      css = session.result ? await cssFrom(session.result) : "";
      if (css.includes(".initial-probe")) break;
      await Bun.sleep(20);
    }
    expect(css).toContain(".initial-probe");
    expect(css).toContain("117px");
  } finally {
    await session.dispose();
    rmSync(external, { recursive: true, force: true });
    rmSync(local, { recursive: true, force: true });
  }
});

it.each(["existing", "empty", "missing", "exact"])(
  "updates %s external declarations through native Bun file and root lifecycle",
  async (shape) => {
    const local = mkdtempSync(join(root, "source-root-"));
    const external = mkdtempSync(join(tmpdir(), "teacss-bun-root-"));
    const sourceRoot = join(external, "sources");
    if (shape !== "missing") mkdirSync(sourceRoot);
    const file = join(sourceRoot, "defs.css");
    const declaration = (width: number) => `@shortcut root-probe "w:[${width}px]"; @safelist "root-probe";`;
    if (shape === "existing") writeFileSync(file, declaration(118));
    const entry = join(local, "index.css");
    writeFileSync(entry, `@source "${shape === "exact" ? file : `${sourceRoot}/**/*.css`}"; @source "!${sourceRoot}/ignored.css"; @teacss;`);
    writeFileSync(join(local, "entry.ts"), 'import "virtual:teacss.css";');
    const session = await watchTeacssBuild({ entrypoints: [join(local, "entry.ts")], root: local }, { configOrPath: entry, defaults: { presets: [presetStandard()] }, debounce: 10 });
    const waitCss = async (width?: number) => {
      let css = "";
      for (let poll = 0; poll < 150; poll++) {
        css = session.result ? await cssFrom(session.result) : "";
        if (width === undefined ? !css.includes(".root-probe") : css.includes(".root-probe") && css.includes(`width: ${width}px`)) break;
        await Bun.sleep(20);
      }
      expect(css.includes(".root-probe")).toBe(width !== undefined);
      if (width !== undefined) expect(css).toContain(`width: ${width}px`);
      expect(css).not.toContain("999px");
    };
    try {
      await waitCss(shape === "existing" ? 118 : undefined);
      mkdirSync(sourceRoot, { recursive: true });
      writeFileSync(join(sourceRoot, "ignored.css"), '@shortcut ignored "w:[999px]"; @safelist "ignored";');
      writeFileSync(file, declaration(119));
      await waitCss(119);
      writeFileSync(file, declaration(120));
      await waitCss(120);
      rmSync(file);
      await waitCss();
      writeFileSync(file, declaration(118));
      await waitCss(118);
      rmSync(sourceRoot, { recursive: true });
      await waitCss();
      mkdirSync(sourceRoot);
      writeFileSync(file, declaration(119));
      await waitCss(119);
    } finally {
      await session.dispose();
      rmSync(external, { recursive: true, force: true });
      rmSync(local, { recursive: true, force: true });
    }
  },
  10000,
);

it.each(["factory", "staging", "permanent factory failure"])("settles declarations created during a failed Bun %s reload", async (phase) => {
  const logs = captureLogs();
  const local = mkdtempSync(join(root, "recovery-race-"));
  const external = mkdtempSync(join(tmpdir(), "teacss-bun-recovery-external-"));
  const file = join(external, "defs.css");
  const entry = join(local, "index.css");
  const attemptsRoot = mkdtempSync(join(tmpdir(), "teacss-attempt-count-"));
  const calls = join(attemptsRoot, "attempts.txt");
  const permanent = phase === "permanent factory failure";
  const entrypoint = join(local, "entry.ts");
  const mutate = `if (!existsSync(${JSON.stringify(file)})) { writeFileSync(${JSON.stringify(file)}, '@shortcut gate "next:rule"; @safelist "gate";'); await new Promise(resolve => setTimeout(resolve, 300)); throw new Error("injected reload failure"); }`;
  writeFileSync(
    join(local, "next.mjs"),
    `import { appendFileSync, existsSync, writeFileSync } from "node:fs"; export default ${permanent || phase === "factory" ? `async () => { appendFileSync(${JSON.stringify(calls)}, "."); await new Promise(resolve => setTimeout(resolve, 100)); ${mutate} ${permanent ? 'throw new Error("permanent failure");' : ""} return { name: "next", rules: [["next:rule", { width: "137px" }]] }; }` : `{ name: "next", rules: [["next:rule", { width: "137px" }]], async configResolved(config) { if (config.content?.filesystem?.length) { ${mutate} } } }`};`,
  );
  writeFileSync(entry, "@teacss;");
  writeFileSync(entrypoint, 'import "virtual:teacss.css";');
  const session = await watchTeacssBuild({ entrypoints: [entrypoint], root: local }, { configOrPath: entry, debounce: 10, defaults: { presets: [presetStandard()] } });
  try {
    writeFileSync(entry, `@presets "./next.mjs"; @source "${external}/**/*.css"; @teacss;`);
    let css = "";
    for (let poll = 0; poll < 150; poll++) {
      css = session.result ? await cssFrom(session.result) : "";
      if (permanent) {
        try {
          if (readFileSync(calls, "utf8").length >= 2) break;
        } catch {}
      } else if (css.includes("137px")) break;
      await Bun.sleep(20);
    }
    if (permanent) {
      expect(readFileSync(calls, "utf8").length).toBeGreaterThanOrEqual(2);
      await Bun.sleep(500);
      const settled = readFileSync(calls, "utf8").length;
      await Bun.sleep(300);
      expect(readFileSync(calls, "utf8").length).toBe(settled);
      expect(css).not.toContain("137px");
    } else {
      expect(css).toContain("137px");
      expect(css).toContain(".gate");
    }
    // A staging failure is not reported through consola.
    logs.check(...(phase === "staging" ? [] : permanent ? ["injected reload failure", "permanent failure"] : ["injected reload failure"]));
  } finally {
    await session.dispose();
    rmSync(attemptsRoot, { recursive: true, force: true });
    rmSync(local, { recursive: true, force: true });
    rmSync(external, { recursive: true, force: true });
  }
});

it("watches future non-CSS members through a nested authored source alias", async () => {
  const local = mkdtempSync(join(tmpdir(), "teacss-bun-content-alias-"));
  const external = mkdtempSync(join(tmpdir(), "teacss-bun-content-target-"));
  const lexical = join(local, "sources");
  mkdirSync(join(lexical, "nested"), { recursive: true });
  symlinkSync(external, join(lexical, "nested", "alias"));
  const initial = join(external, "old.html");
  const added = join(external, "new.html");
  writeFileSync(initial, "first:rule");
  const entry = join(local, "index.css");
  const text = `@presets "./preset.mjs"; @source "${lexical}/**/*.html"; @teacss;`;
  writeFileSync(entry, text);
  writeFileSync(join(local, "preset.mjs"), 'export default { name: "fixture", rules: [["first:rule", { width: "111px" }], ["added:rule", { width: "222px" }], ["changed:rule", { width: "333px" }]] };');
  writeFileSync(join(local, "entry.ts"), 'import "virtual:teacss.css";');
  const session = await watchTeacssBuild({ root: local, entrypoints: [join(local, "entry.ts")], outdir: join(local, "dist") }, { configOrPath: entry, debounce: 10 });
  const waitCss = async (present: number[], absent: number[]) => {
    let css = "";
    for (let poll = 0; poll < 150; poll++) {
      css = await cssFrom(requireBuildResult(session));
      if (present.every((width) => css.includes(`${width}px`)) && absent.every((width) => !css.includes(`${width}px`))) break;
      await Bun.sleep(20);
    }
    for (const width of present) expect(css).toContain(`${width}px`);
    for (const width of absent) expect(css).not.toContain(`${width}px`);
  };
  try {
    await waitCss([111], [222]);
    writeFileSync(added, "added:rule");
    await waitCss([111, 222], []);
    writeFileSync(initial, "changed:rule");
    await waitCss([222, 333], [111]);
    rmSync(added);
    await waitCss([333], [222]);
    writeFileSync(added, "first:rule");
    await waitCss([111, 333], [222]);
    expect(readFileSync(entry, "utf8")).toBe(text);
  } finally {
    await session.dispose();
    rmSync(local, { recursive: true, force: true });
    rmSync(external, { recursive: true, force: true });
  }
});

it("replaces an errored native source watcher before observing a future nested member", async () => {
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
  const changed = new Set<nativeFs.FSWatcher>();
  const ownership = new AsyncLocalStorage<boolean>();
  let forwardSourceEvents = true;
  const watch = nativeFs.watch;
  const intercepted = spyOn(nativeFs, "watch").mockImplementation(((directory: string, options: nativeFs.WatchOptions, emit: (event: string, filename: string | Buffer | null) => void) => {
    const ownedSource = ownership.getStore() === true || directory === external || directory.startsWith(`${external}${sep}`);
    const handle = watch(directory, options, (event, filename) => {
      if (forwardSourceEvents || !ownedSource) emit(event, filename);
    });
    if (directory === external && options.recursive) {
      handles.push(handle);
      handle.on("change", (_event, filename) => {
        if (filename?.toString() === "unseen/future.css") changed.add(handle);
      });
      handle.on("close", () => closed.add(handle));
    }
    return handle;
  }) as typeof nativeFs.watch);
  let close: (() => Promise<void>) | undefined;
  try {
    nativeFs.writeFileSync(join(local, "entry.ts"), 'import "virtual:teacss.css";');
    const errors: unknown[] = [];
    const session = await ownership.run(true, () =>
      watchTeacssBuild(
        { root: local, entrypoints: [join(local, "entry.ts")], outdir: join(local, "dist") },
        {
          configOrPath: entry,
          debounce: 10,
          onError(error) {
            errors.push(error);
          },
        },
      ),
    );
    close = () => session.dispose();
    const readCss = async () => cssFrom(requireBuildResult(session));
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
    const beforeRecovery = session.version;
    handles[0].emit("error", failure);
    for (let poll = 0; poll < 150 && (handles.length < 2 || !closed.has(handles[0]) || session.version <= beforeRecovery); poll++) await Bun.sleep(20);
    expect(closed.has(handles[0])).toBe(true);
    expect(handles).toHaveLength(2);
    expect(handles[1]).not.toBe(handles[0]);
    expect(session.version).toBeGreaterThan(beforeRecovery);
    nativeFs.writeFileSync(join(external, "unseen", "future.css"), '@shortcut future "future:rule"; @safelist "future";');
    for (let poll = 0; poll < 150; poll++) {
      css = await readCss();
      if (css.includes("103px") && changed.has(handles[1])) break;
      await Bun.sleep(20);
    }
    expect(css).toContain("101px");
    expect(css).toContain("103px");
    expect(changed.has(handles[1])).toBe(true);
    expect(css).toContain("201px");
    expect(nativeFs.readFileSync(entry, "utf8")).toBe(entryText);
    expect(errors).toEqual([failure]);
    // Buffered native changes can follow CSS publication; isolate the no-event fault budget after proving replacement delivery.
    forwardSourceEvents = false;
    const beforeSecondRecovery = session.version;
    handles[1].emit("error", failure);
    for (let poll = 0; poll < 150 && (handles.length < 3 || !closed.has(handles[1]) || session.version <= beforeSecondRecovery); poll++) await Bun.sleep(20);
    expect(handles).toHaveLength(3);
    expect(closed.has(handles[1])).toBe(true);
    expect(handles[2]).not.toBe(handles[1]);
    expect(session.version).toBeGreaterThan(beforeSecondRecovery);
    // A rebuild reconciles before and after Bun.build and may queue a stabilization build that
    // reconciles again; wait until no build publishes for ten polls so only the fault can act.
    for (let poll = 0, quiet = 0, seen = session.version; poll < 150 && quiet < 10; poll++) {
      await Bun.sleep(20);
      quiet = session.version === seen ? quiet + 1 : 0;
      seen = session.version;
    }
    const beforeUnpromptedFault = session.version;
    handles[2].emit("error", failure);
    for (let poll = 0; poll < 10; poll++) await Bun.sleep(20);
    expect(session.version).toBe(beforeUnpromptedFault);
    expect(handles).toHaveLength(3);
    expect(errors).toEqual([failure, failure, failure]);
    expect(closed.has(handles[2])).toBe(true);
  } finally {
    await close?.();
    intercepted.mockRestore();
    ownership.disable();
    nativeFs.rmSync(local, { recursive: true, force: true });
    nativeFs.rmSync(external, { recursive: true, force: true });
  }
}, 15000);

it.each(["file", "alias"] as const)("recovers independent initial declaration read failures through %s sources", async (kind) => {
  const owned = nativeFs.realpathSync(mkdtempSync(join(tmpdir(), "teacss-bun-first-source-")));
  const sessions: Awaited<ReturnType<typeof watchTeacssBuild>>[] = [];
  const members: string[] = [];
  const entries: Array<{ path: string; text: string }> = [];
  const errors: unknown[][] = [[], []];
  const builds = [0, 0];
  const blocked = new Set<string>();
  const cause = Object.freeze(Object.assign(new Error("declaration read denied"), { code: "EACCES" }));
  const read = nativeFs.readFileSync;
  const intercepted = spyOn(nativeFs, "readFileSync").mockImplementation(((...args: Parameters<typeof nativeFs.readFileSync>) => {
    if (blocked.has(String(args[0]))) throw cause;
    return read(...args);
  }) as typeof nativeFs.readFileSync);
  const declaration = (value: number) => `@shortcut probe "w:[${value}px]"; @safelist "probe";`;
  try {
    for (let index = 0; index < 2; index++) {
      const project = join(owned, `project-${index}`);
      const external = join(owned, `external-${index}`);
      const physical = join(owned, `physical-${index}`);
      for (const directory of [project, external, physical]) mkdirSync(directory);
      const member = kind === "alias" ? join(physical, "defs.css") : join(external, "alias.css");
      members.push(member);
      writeFileSync(member, declaration(101));
      if (kind === "alias") {
        symlinkSync(member, join(external, "alias.css"));
        blocked.add(join(external, "alias.css"));
      } else chmodSync(member, 0);
      const entry = join(project, "index.css");
      const text = `@source "${external}/**/*.css"; @teacss;`;
      entries.push({ path: entry, text });
      writeFileSync(entry, text);
      writeFileSync(join(project, "app.ts"), 'import "virtual:teacss.css";');
      sessions.push(
        await watchTeacssBuild(
          { root: project, entrypoints: [join(project, "app.ts")], outdir: join(project, "dist") },
          {
            configOrPath: entry,
            defaults: { presets: [presetStandard()] },
            debounce: 5,
            onError: (error) => {
              errors[index].push(error);
            },
            onBuild: () => {
              builds[index]++;
            },
          },
        ),
      );
      expect(sessions[index].version).toBe(0);
      expect(errors[index]).toContainEqual(expect.objectContaining({ code: "EACCES" }));
    }
    blocked.delete(join(owned, "external-0", "alias.css"));
    chmodSync(members[0], 0o600);
    await rewriteUntilObserved(members[0], declaration(102), async () => sessions[0].result !== undefined && (await cssFrom(requireBuildResult(sessions[0]))).includes("102px"), "physical source repair after initial read failure");
    expect(sessions[1].version).toBe(0);
    await sessions[0].dispose();
    const closedBuilds = builds[0];
    blocked.delete(join(owned, "external-1", "alias.css"));
    chmodSync(members[1], 0o600);
    await rewriteUntilObserved(members[1], declaration(103), async () => sessions[1].result !== undefined && (await cssFrom(requireBuildResult(sessions[1]))).includes("103px"), "independent remaining source repair");
    writeFileSync(members[0], declaration(104));
    expect(builds[0]).toBe(closedBuilds);
    for (const entry of entries) expect(readFileSync(entry.path, "utf8")).toBe(entry.text);
  } finally {
    for (const session of sessions) await session.dispose();
    intercepted.mockRestore();
    for (const member of members) chmodSync(member, 0o600);
    rmSync(owned, { recursive: true, force: true });
  }
});

it("recovers initial watch permission failure through retained bounded sentinels", async () => {
  const owned = nativeFs.realpathSync(mkdtempSync(join(tmpdir(), "teacss-bun-watch-permission-")));
  const project = join(owned, "project");
  const external = join(owned, "external");
  const healthy = join(owned, "healthy");
  const unrelated = join(owned, "unrelated");
  for (const directory of [project, external, healthy, unrelated]) mkdirSync(directory);
  const source = join(external, "defs.css");
  const entry = join(project, "index.css");
  const text = `@source "${external}/**/*.css"; @source "${healthy}/**/*.css"; @teacss;`;
  writeFileSync(source, '@shortcut probe "w:[101px]"; @safelist "probe";');
  writeFileSync(join(healthy, "defs.css"), '@shortcut healthy "w:[201px]"; @safelist "healthy";');
  writeFileSync(entry, text);
  writeFileSync(join(project, "app.ts"), 'import "virtual:teacss.css";');
  chmodSync(external, 0);
  const handles: Array<{ directory: string; recursive: boolean }> = [];
  const errors: unknown[] = [];
  const watch = nativeFs.watch;
  const intercepted = spyOn(nativeFs, "watch").mockImplementation(((...args: Parameters<typeof nativeFs.watch>) => {
    const handle = watch(...args);
    const options: unknown = args[1];
    handles.push({ directory: String(args[0]), recursive: !!(options && typeof options === "object" && "recursive" in options && options.recursive) });
    return handle;
  }) as typeof nativeFs.watch);
  let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
  try {
    session = await watchTeacssBuild(
      { root: project, entrypoints: [join(project, "app.ts")], outdir: join(project, "dist") },
      {
        configOrPath: entry,
        defaults: { presets: [presetStandard()] },
        debounce: 5,
        onError: (error) => {
          errors.push(error);
        },
      },
    );
    expect(errors).toContainEqual(expect.objectContaining({ code: "EACCES", path: external }));
    expect(handles).toContainEqual({ directory: owned, recursive: false });
    expect(handles).toContainEqual({ directory: healthy, recursive: true });
    expect(handles.filter((handle) => handle.recursive).every((handle) => handle.directory === healthy || handle.directory === project)).toBe(true);
    expect(handles.some((handle) => handle.directory === unrelated)).toBe(false);
    chmodSync(external, 0o700);
    await rewriteUntilObserved(source, '@shortcut probe "w:[102px]"; @safelist "probe";', async () => session?.result !== undefined && (await cssFrom(requireBuildResult(session))).includes("102px"), "source-only permission repair");
    expect(await cssFrom(requireBuildResult(session))).toContain("201px");
    expect(readFileSync(entry, "utf8")).toBe(text);
  } finally {
    await session?.dispose();
    intercepted.mockRestore();
    chmodSync(external, 0o700);
    rmSync(owned, { recursive: true, force: true });
  }
});

it.each(["tree", "exact"] as const)("recovers an initial blocked ancestor for a %s source while observing healthy roots", async (kind) => {
  const owned = nativeFs.realpathSync(mkdtempSync(join(tmpdir(), "teacss-bun-ancestor-permission-")));
  const project = join(owned, "project");
  const blocked = join(owned, "blocked");
  const external = join(blocked, "external");
  const healthy = join(owned, "healthy");
  for (const directory of [project, external, healthy]) mkdirSync(directory, { recursive: true });
  const source = join(external, "defs.css");
  const healthySource = join(healthy, "defs.css");
  const declaration = (name: string, width: number) => `@shortcut ${name} "w:[${width}px]"; @safelist "${name}";`;
  writeFileSync(source, declaration("probe", 101));
  writeFileSync(healthySource, declaration("healthy", 201));
  const entry = join(project, "index.css");
  const text = `@source "${kind === "tree" ? `${external}/**/*.css` : source}"; @source "${healthy}/**/*.css"; @teacss;`;
  writeFileSync(entry, text);
  writeFileSync(join(project, "app.ts"), 'import "virtual:teacss.css";');
  chmodSync(blocked, 0);
  const delivery = new AsyncLocalStorage<boolean>();
  const handles: Array<{ directory: string; recursive: boolean; closed: boolean }> = [];
  const events: string[] = [];
  const errors: unknown[] = [];
  const watch = nativeFs.watch;
  const intercepted = spyOn(nativeFs, "watch").mockImplementation(((...args: Parameters<typeof nativeFs.watch>) => {
    if (!delivery.getStore()) return watch(...args);
    const directory = String(args[0]);
    const options: unknown = args[1];
    const record = { directory, recursive: !!(options && typeof options === "object" && "recursive" in options && options.recursive), closed: false };
    const handle = watch(...args);
    handles.push(record);
    handle.on("change", (_event, filename) => {
      if (directory === healthy && filename != null) events.push(filename.toString());
    });
    handle.on("close", () => {
      record.closed = true;
    });
    return handle;
  }) as typeof nativeFs.watch);
  let session: Awaited<ReturnType<typeof watchTeacssBuild>> | undefined;
  try {
    session = await delivery.run(true, () =>
      watchTeacssBuild(
        { root: project, entrypoints: [join(project, "app.ts")], outdir: join(project, "dist") },
        {
          configOrPath: entry,
          defaults: { presets: [presetStandard()] },
          debounce: 5,
          onError: (error) => {
            errors.push(error);
          },
        },
      ),
    );
    expect(session.version).toBe(0);
    expect(errors).toContainEqual(expect.objectContaining({ code: "EACCES", path: blocked, syscall: "scandir" }));
    expect(errors).toContainEqual(expect.objectContaining({ code: "EACCES", path: external, syscall: "stat" }));
    expect(handles).toContainEqual(expect.objectContaining({ directory: owned, recursive: false }));
    expect(handles).toContainEqual(expect.objectContaining({ directory: healthy, recursive: true }));
    expect(handles.filter((handle) => handle.recursive).every((handle) => handle.directory === healthy || handle.directory === project)).toBe(true);
    const before = errors.length;
    writeFileSync(healthySource, declaration("healthy", 202));
    await waitFor(() => events.includes("defs.css") && errors.length > before, "healthy root observation while the ancestor stays blocked");
    expect(session.version).toBe(0);
    chmodSync(blocked, 0o700);
    writeFileSync(source, declaration("probe", 102));
    await waitForBuildVersion(session, 1);
    const css = await cssFrom(requireBuildResult(session));
    expect(css).toContain("102px");
    expect(css).toContain("202px");
    expect(readFileSync(entry, "utf8")).toBe(text);
  } finally {
    await session?.dispose();
    intercepted.mockRestore();
    chmodSync(blocked, 0o700);
    rmSync(owned, { recursive: true, force: true });
  }
  await waitFor(() => handles.every((handle) => handle.closed), "all owned permission-recovery handles to close");
});
