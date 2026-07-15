import { afterEach, expect, it } from "bun:test";
import { EventEmitter } from "node:events";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import { pluginTeacss } from "./index";

const root = join(import.meta.dir, ".tmp", "empty-root");
const tempDirs: string[] = [];

function configTempDir(prefix: string) {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

it("exposes the plugin pair with a global-mode api", () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  expect(plugins.map((p) => p.name)).toEqual(["teacss", "teacss:api"]);

  const api = (plugins[1] as any).api;
  expect(api.getMode()).toBe("global");
  expect(api.getContext()).toBeTruthy();
});

it("keeps one invalidation listener and releases it when the plugin closes", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();
  const invalidationListeners: Array<() => void> = [];
  ctx.onInvalidate = (listener: () => void) => {
    invalidationListeners.push(listener);
    return () => {
      const index = invalidationListeners.indexOf(listener);
      if (index >= 0) invalidationListeners.splice(index, 1);
    };
  };

  await main.configResolved({ command: "serve", root });
  await main.configResolved({ command: "serve", root });

  const createServer = () => {
    let updates = 0;
    return {
      httpServer: new EventEmitter(),
      moduleGraph: { getModuleById: () => ({ url: "/__tea.css" }), invalidateModule() {} },
      ws: { send: () => updates++ },
      updates: () => updates,
    };
  };
  const first = createServer();
  const second = createServer();
  main.configureServer(first);
  main.configureServer(second);

  expect(invalidationListeners.length).toEqual(1);
  for (const listener of invalidationListeners) listener();
  expect(first.updates()).toEqual(0);
  expect(second.updates()).toEqual(1);

  await main.closeBundle();
  expect(invalidationListeners.length).toEqual(0);

  const third = createServer();
  main.configureServer(third);
  expect(invalidationListeners.length).toEqual(1);
  third.httpServer.emit("close");
  expect(invalidationListeners.length).toEqual(0);
});

it("scans source and serves generated CSS from the virtual entry", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ command: "serve", root: root });

  const resolved = await main.resolveId("virtual:teacss.css");
  expect(resolved).toBe("/__tea.css");

  await main.transform('<div class="p:4 bg-color:red-500"></div>', join(root, "demo.html"));

  const css = await main.load(resolved);
  expect(css).toContain("padding");
  expect(css).toContain("background-color");
});

it("removes tokens when a served module no longer contains them", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const id = join(root, "hot.tsx");

  await main.configResolved({ command: "serve", root: root });

  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class="p:4"></div>', id);

  const before = await main.load(resolved);
  expect(before).toContain(".p\\:4");

  await main.transform("<div></div>", id);

  const after = await main.load(resolved);
  expect(after).not.toContain(".p\\:4");
});

it("removes tokens when a served module is deleted", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();
  const id = join(root, "deleted.tsx");

  await main.configResolved({ command: "serve", root: root });

  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class=":css-card: d:flex"></div>', id);
  await main.transform('<div class="m:2"></div>', `${id}?vue&type=template`);
  expect(ctx.generator.config.shortcuts.some(([name]: [string]) => name === "css-card")).toEqual(true);
  await main.watchChange(id, { event: "delete" });

  const css = await main.load(resolved);
  expect(css.includes(".css-card")).toEqual(false);
  expect(css.includes(".m\\:2")).toEqual(false);
  expect(ctx.generator.config.shortcuts.some(([name]: [string]) => name === "css-card")).toEqual(false);
});

it("removes tokens when a served module becomes ignored", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const id = join(root, "ignored.tsx");

  await main.configResolved({ command: "serve", root: root });

  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class="p:4"></div>', id);
  await main.transform('/* @teacss-ignore */\n<div class="p:4"></div>', id);

  const css = await main.load(resolved);
  expect(css.includes(".p\\:4")).toEqual(false);
});

it("keeps the latest module when source transforms finish out of order", async () => {
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const plugins = pluginTeacss({
    presets: [presetStandard()],
    transformers: [
      {
        name: "delayed-transformer",
        async transform(code) {
          if (!code.original.includes("p:4")) return;
          markStarted();
          await pending;
        },
      },
    ],
  });
  const main = plugins[0] as any;
  const id = join(root, "out-of-order.tsx");

  await main.configResolved({ command: "serve", root });
  const resolved = await main.resolveId("virtual:teacss.css");
  const stale = main.transform('<div class="p:4"></div>', id);
  await started;

  await main.transform('<div class="p:2"></div>', id);
  release();
  await stale;

  const css = await main.load(resolved);
  expect(css.includes(".p\\:2")).toEqual(true);
  expect(css.includes(".p\\:4")).toEqual(false);
});

it("does not restore an in-flight module after it is deleted", async () => {
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const plugins = pluginTeacss({
    presets: [presetStandard()],
    transformers: [
      {
        name: "delayed-transformer",
        async transform() {
          markStarted();
          await pending;
        },
      },
    ],
  });
  const main = plugins[0] as any;
  const id = join(root, "deleted-in-flight.tsx");

  await main.configResolved({ command: "serve", root });
  const resolved = await main.resolveId("virtual:teacss.css");
  const stale = main.transform('<div class="p:4"></div>', id);
  await started;

  await main.watchChange(id, { event: "delete" });
  release();
  await stale;

  const css = await main.load(resolved);
  expect(css.includes(".p\\:4")).toEqual(false);
});

it("registers the CSS entry and entry-discovery topology as watched files", async () => {
  const configRoot = configTempDir("config-watch-");
  const entry = join(configRoot, "index.css");
  writeFileSync(entry, '@preset "@teacss/preset-standard";\n@teacss;\n');
  const main = pluginTeacss()[0] as any;
  const watched: string[] = [];

  await main.configResolved({ command: "build", root: configRoot });
  await main.buildStart.call({
    addWatchFile(file: string) {
      watched.push(file);
    },
  });

  expect(watched).toEqual([entry, join(configRoot, "package.json"), join(configRoot, "src", "index.css")]);
});

it("keeps CSS entry discovery when only Vite options are passed", async () => {
  const configRoot = configTempDir("config-vite-options-");
  writeFileSync(join(configRoot, "index.css"), '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #abcabc; }\n@teacss;\n');
  const plugins = pluginTeacss({ lightningcss: false, mode: "global" });
  const main = plugins[0] as any;
  const api = (plugins[1] as any).api;

  await main.configResolved({ command: "serve", root: configRoot });

  expect((await api.getContext().getConfig()).theme?.colors?.brand?.["500"]).toEqual("#abcabc");
});

it("reloads when a higher-priority CSS entry is added", async () => {
  const configRoot = configTempDir("config-priority-");
  const fallbackEntry = join(configRoot, "src", "index.css");
  const primaryEntry = join(configRoot, "index.css");
  mkdirSync(join(configRoot, "src"), { recursive: true });
  writeFileSync(fallbackEntry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
  const main = pluginTeacss()[0] as any;
  const id = join(configRoot, "app.tsx");

  await main.configResolved({ command: "serve", root: configRoot });
  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class="bg-color:brand-500"></div>', id);
  expect((await main.load(resolved)).includes("#111111")).toEqual(true);

  writeFileSync(primaryEntry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  await main.watchChange.call({ addWatchFile() {} }, primaryEntry, { event: "create" });

  const css = await main.load(resolved);
  expect(css.includes("#222222")).toEqual(true);
  expect(css.includes("#111111")).toEqual(false);
});

it("reloads the CSS configuration entry when it changes", async () => {
  const configRoot = configTempDir("config-reload-");
  const entry = join(configRoot, "index.css");
  writeFileSync(entry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
  const main = pluginTeacss()[0] as any;
  const id = join(configRoot, "app.tsx");

  await main.configResolved({ command: "serve", root: configRoot });

  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class="bg-color:brand-500"></div>', id);
  expect((await main.load(resolved)).includes("#111111")).toEqual(true);

  writeFileSync(entry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });

  const css = await main.load(resolved);
  expect(css.includes("#222222")).toEqual(true);
  expect(css.includes("#111111")).toEqual(false);
});

it("replays source transformers after the CSS configuration reloads", async () => {
  const configRoot = configTempDir("config-transform-replay-");
  const entry = join(configRoot, "index.css");
  const id = join(configRoot, "app.tsx");
  writeFileSync(entry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
  const plugins = pluginTeacss();
  const main = plugins[0] as any;

  await main.configResolved({ command: "serve", root: configRoot });
  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class=":css-card: d:flex"></div>', id);
  expect((await main.load(resolved)).includes("display:flex")).toEqual(true);

  writeFileSync(entry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });

  const css = await main.load(resolved);
  expect(css.includes(".css-card")).toEqual(true);
  expect(css.includes("display:flex")).toEqual(true);
});

it("invalidates Vite modules when configuration replay changes transformed code", async () => {
  const configRoot = configTempDir("config-transform-output-");
  const entry = join(configRoot, "index.css");
  const id = join(configRoot, "app.tsx");
  writeFileSync(entry, '@preset "@teacss/preset-standard";\n@teacss;\n');
  let revision = 0;
  const plugins = pluginTeacss(undefined, {
    transformers: [
      {
        name: "config-sensitive-output-test",
        idFilter: (moduleId) => moduleId.endsWith(".tsx"),
        transform(code) {
          code.appendLeft(code.original.length, `/* config-revision:${revision} */`);
        },
        onModuleRemoved(moduleId) {
          if (moduleId === id) revision++;
        },
      },
    ],
  });
  const main = plugins[0] as any;
  const invalidated: object[] = [];
  const messages: Array<{ type: string }> = [];
  const moduleNode = { url: "/app.tsx" };

  await main.configResolved({ command: "serve", root: configRoot });
  main.configureServer({
    moduleGraph: {
      getModuleById(moduleId: string) {
        return moduleId === id ? moduleNode : undefined;
      },
      invalidateModule(module: object) {
        invalidated.push(module);
      },
    },
    ws: {
      send(message: { type: string }) {
        messages.push(message);
      },
    },
  });

  const initial = await main.transform('<div class="p:4"></div>', id);
  expect(initial.code.includes("config-revision:0")).toEqual(true);

  writeFileSync(entry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });

  expect(invalidated).toEqual([moduleNode]);
  expect(messages.some((message) => message.type === "full-reload")).toEqual(true);
});

it("finishes in-flight transforms before configuration replay", async () => {
  const configRoot = configTempDir("config-transform-pending-");
  const entry = join(configRoot, "index.css");
  const id = join(configRoot, "app.tsx");
  writeFileSync(entry, '@preset "@teacss/preset-standard";\n@teacss;\n');
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let first = true;
  const events: string[] = [];
  const plugins = pluginTeacss(undefined, {
    transformers: [
      {
        name: "stateful-replay-test",
        idFilter: (moduleId) => moduleId.endsWith(".tsx"),
        async transform() {
          if (first) {
            first = false;
            markStarted();
            await pending;
          }
          events.push("transform");
        },
        onModuleRemoved(moduleId) {
          if (moduleId === id) events.push("remove");
        },
      },
    ],
  });
  const main = plugins[0] as any;

  await main.configResolved({ command: "serve", root: configRoot });
  const transform = main.transform('<div class="p:4"></div>', id);
  await started;

  writeFileSync(entry, '@preset "@teacss/preset-standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  const reload = main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });
  await Promise.resolve();
  release();
  await Promise.all([transform, reload]);

  expect(events).toEqual(["transform", "remove", "transform"]);
});

it("inlines @apply (incl. conditions) in .css via the directives transformer", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ command: "serve", root: root });

  const res = await main.transform(".btn{ @apply p:4 m:2@hover; }", join(root, "x.css"));
  expect(res?.code).toContain("padding:"); // unconditioned → inlined
  expect(res?.code).toContain(".btn:hover{"); // @hover → host-scoped rule
  expect(res?.code).not.toContain("@apply");

  // Fast-bail: CSS without directives is left untouched (no transform result).
  const plain = await main.transform(".y{ color: red; }", join(root, "y.css"));
  expect(plain).toBeNull();
});

it("runs the pre-phase transformer: `:css:` compiles to a hashed class (default-on)", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ command: "serve", root: root });

  // preset-standard ships transformerCompileClass (enforce: "pre") on by default;
  // the vite hook must run the pre phase for `:css:` to be rewritten.
  const res = await main.transform('<div class=":css: d:flex p:4" />', join(root, "demo.tsx"));
  expect(res?.code).toMatch(/class="css-[0-9a-z]{6}"/);
  expect(res?.code).not.toContain(":css:");
});

it("routes Vite's CSS pipeline through lightningcss by default (replacing PostCSS + esbuild)", () => {
  const main = pluginTeacss({ presets: [presetStandard()] })[0] as any;
  const patch = main.config({}, { command: "build" });
  expect(patch.css.transformer).toBe("lightningcss"); // replaces PostCSS
  expect(patch.build.cssMinify).toBe("lightningcss"); // replaces esbuild
  expect(patch.css.lightningcss).toBeUndefined(); // no options forwarded by default
});

it("`lightningcss: false` keeps Vite's PostCSS + esbuild pipeline", () => {
  const main = pluginTeacss({ presets: [presetStandard()], lightningcss: false })[0] as any;
  expect(main.config({}, { command: "build" })).toBeUndefined();
});

it("forwards lightningcss options (object form)", () => {
  const opts = { drafts: { customMedia: true } };
  const main = pluginTeacss({ presets: [presetStandard()], lightningcss: opts })[0] as any;
  expect(main.config({}, { command: "build" }).css.lightningcss).toEqual(opts);
});

it("never overrides a CSS pipeline the user configured explicitly", () => {
  const main = pluginTeacss({ presets: [presetStandard()], lightningcss: true })[0] as any;
  // User pinned PostCSS + esbuild — both must be left untouched.
  const patch = main.config({ css: { transformer: "postcss" }, build: { cssMinify: "esbuild" } }, { command: "build" });
  expect(patch.css).toBeUndefined();
  expect(patch.build).toBeUndefined();
});

it("keeps the `lightningcss` switch out of the engine config", async () => {
  // It's a vite-only flag; the generator must never see it.
  const api = (pluginTeacss({ presets: [presetStandard()], lightningcss: true })[1] as any).api;
  const ctx = api.getContext();
  await ctx.ready;
  expect((await ctx.getConfig()).lightningcss).toBeUndefined();
});

it("emits a build placeholder and replaces it in generateBundle", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ command: "build", root: root });
  const resolved = await main.resolveId("virtual:teacss.css");

  // Build mode serves a placeholder, not the (incomplete) CSS.
  const placeholder = await main.load(resolved);
  expect(placeholder).toContain("teacss-placeholder");

  // After scanning a utility, generateBundle rewrites the placeholder in CSS assets.
  await main.transform('<div class="p:4"></div>', join(root, "demo.html"));
  const binaryAsset = new TextEncoder().encode(placeholder);
  const bundle: Record<string, any> = {
    "a.css": { type: "asset", fileName: "a.css", source: `.x{}\n${placeholder}\n${placeholder}` },
    "b.css": { type: "asset", fileName: "b.css", source: new TextEncoder().encode(placeholder) },
    "image.bin": { type: "asset", fileName: "image.bin", source: binaryAsset },
  };
  await main.generateBundle({}, bundle);

  expect(bundle["a.css"].source).toContain("padding");
  expect(bundle["a.css"].source).not.toContain("teacss-placeholder");
  expect(bundle["a.css"].source.match(/padding/g)?.length).toEqual(2);
  expect(bundle["b.css"].source).toContain("padding");
  expect(bundle["b.css"].source).not.toContain("teacss-placeholder");
  expect(bundle["image.bin"].source).toEqual(binaryAsset);
});
