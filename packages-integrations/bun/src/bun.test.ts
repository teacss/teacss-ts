import { afterAll, describe, expect, it } from "bun:test";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import type { OnLoadArgs, OnLoadCallback, OnStartCallback, PluginBuilder, PluginConstraints } from "bun";
import { pluginTeacss } from "./index";

const root = mkdtempSync(join(tmpdir(), "teacss-bun-"));
// A component using TeaCSS classes, an entry that pulls in the virtual stylesheet
// and a hand-written `.css` with `@apply`.
writeFileSync(join(root, "App.tsx"), `export default () => <div class="p:4 bg-color:red-500" />;`);
writeFileSync(join(root, "styles.css"), `.btn { @apply p:4 m:2; }`);
writeFileSync(join(root, "entry.ts"), `import "virtual:teacss.css";\nimport "./styles.css";\n`);
mkdirSync(join(root, "storybook-static"));
writeFileSync(join(root, "storybook-static", "stale.tsx"), `<div class="d:grid" />;`);

afterAll(() => rmSync(root, { recursive: true, force: true }));

const cssFrom = async (out: Awaited<ReturnType<typeof Bun.build>>) => (await Promise.all(out.outputs.filter((o) => o.path.endsWith(".css")).map((o) => o.text()))).join("\n");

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
  it("generates utilities from scanned content via the virtual stylesheet", async () => {
    const out = await Bun.build({
      entrypoints: [join(root, "entry.ts")],
      root,
      plugins: [pluginTeacss({ presets: [presetStandard()] })],
    });
    expect(out.success).toBe(true);

    const css = await cssFrom(out);
    expect(css).toContain("padding"); // p:4 (from App.tsx)
    expect(css).toContain("background-color"); // bg-color:red-500 (from App.tsx)
  });

  it("inlines @apply in a .css file", async () => {
    const out = await Bun.build({
      entrypoints: [join(root, "entry.ts")],
      root,
      plugins: [pluginTeacss({ presets: [presetStandard()] })],
    });
    const css = await cssFrom(out);
    expect(css).not.toContain("@apply"); // styles.css `.btn { @apply … }` was expanded
    expect(css).toContain(".btn"); // the rule survives, with declarations inlined
  });

  it("ignores generated Storybook output during the default scan", async () => {
    const out = await Bun.build({
      entrypoints: [join(root, "entry.ts")],
      root,
      plugins: [pluginTeacss({ presets: [presetStandard()] })],
    });
    const css = await cssFrom(out);
    expect(css).not.toContain(".d\\:grid");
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

  it("reloads CSS entry config when a plugin instance is reused", async () => {
    const base = join(import.meta.dir, ".tmp");
    mkdirSync(base, { recursive: true });
    const configRoot = mkdtempSync(join(base, "config-reuse-"));
    const entry = join(configRoot, "index.css");
    writeFileSync(join(configRoot, "App.tsx"), 'export default () => <div class="bg-color:brand-500" />;');
    writeFileSync(join(configRoot, "entry.ts"), 'import "virtual:teacss.css";\n');
    writeFileSync(entry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
    const plugin = pluginTeacss();

    try {
      const first = await Bun.build({ entrypoints: [join(configRoot, "entry.ts")], root: configRoot, plugins: [plugin] });
      expect(hasBrandColor(await cssFrom(first), "#111")).toEqual(true);

      writeFileSync(entry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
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
    writeFileSync(join(rootA, "index.css"), '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
    writeFileSync(join(rootB, "App.tsx"), '<div class="bg-color:brand-500" />\n');
    writeFileSync(join(rootB, "index.css"), '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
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
    writeFileSync(entry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
    const plugin = pluginTeacss();
    const build = pluginHarness(rebuildRoot);

    try {
      await plugin.setup(build.builder);
      await build.start();
      const first = await build.loadVirtual();
      expect(hasBrandColor(first, "#111")).toEqual(true);

      writeFileSync(entry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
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
