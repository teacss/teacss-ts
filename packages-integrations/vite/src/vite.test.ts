import { afterEach, expect, it, jest, spyOn } from "bun:test";
import { EventEmitter } from "node:events";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveEntryConfig } from "@teacss/config";
import { presetStandard } from "@teacss/preset-standard";
import { consola } from "consola";
import { build, createServer } from "vite";
import { captureLogs } from "../../../scripts/test-logs";
import { pluginTeacss } from "./index";

const root = join(import.meta.dir, ".tmp", "empty-root");
const tempDirs: string[] = [];
const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
const waitForEntryInvalidation = () => new Promise((resolve) => setTimeout(resolve, 30));

function fontAssetContext() {
  return {
    emitFile(asset: { name: string }) {
      return asset.name;
    },
    getFileName(reference: string) {
      return reference;
    },
  };
}

function configTempDir(prefix: string) {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  jest.restoreAllMocks();
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

it("exposes the global-mode api and CSS optimization guards", () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  expect(plugins.map((p) => p.name)).toEqual(["teacss", "teacss:api", "teacss:easing-source", "teacss:easing-output"]);

  const api = (plugins[1] as any).api;
  expect(api.getMode()).toBe("global");
  expect(api.getContext()).toBeTruthy();
});

it("keeps one invalidation binding per active server and releases it when the plugin closes", async () => {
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

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });
  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });

  const createServer = () => {
    let updates = 0;
    const watcher = new EventEmitter();
    watcher.on("change", () => updates++);
    return {
      hot: new EventEmitter(),
      httpServer: new EventEmitter(),
      moduleGraph: { getModuleById: () => ({ id: "/__tea.css", file: "/__tea.css", transformResult: {} }), invalidateModule: () => {} },
      updates: () => updates,
      waitForRequestsIdle: async () => {},
      watcher,
    };
  };
  const first = createServer();
  const second = createServer();
  main.configureServer(first);
  main.configureServer(second);
  expect(first.hot.listenerCount("teacss:css-ready")).toEqual(0);
  expect(second.hot.listenerCount("teacss:css-ready")).toEqual(1);
  second.hot.emit("teacss:css-ready");

  expect(invalidationListeners.length).toEqual(1);
  for (const listener of invalidationListeners) listener();
  await waitForEntryInvalidation();
  expect(first.updates()).toEqual(0);
  expect(second.updates()).toEqual(1);

  await main.closeBundle();
  expect(invalidationListeners.length).toEqual(0);
  expect(second.hot.listenerCount("teacss:css-ready")).toEqual(0);

  main.buildStart.call({ addWatchFile() {} });
  expect(invalidationListeners.length).toEqual(1);

  const third = createServer();
  main.configureServer(third);
  expect(invalidationListeners.length).toEqual(1);
  expect(second.hot.listenerCount("teacss:css-ready")).toEqual(0);
  expect(third.hot.listenerCount("teacss:css-ready")).toEqual(1);
  third.httpServer.emit("close");
  expect(invalidationListeners.length).toEqual(0);
  expect(third.hot.listenerCount("teacss:css-ready")).toEqual(0);
});

it("stops retrying when the ready virtual stylesheet is absent from the module graph", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();
  const invalidationListeners: Array<() => void> = [];
  const hot = new EventEmitter();
  const httpServer = new EventEmitter();
  let lookups = 0;
  ctx.onInvalidate = (listener: () => void) => {
    invalidationListeners.push(listener);
    return () => {};
  };

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });
  main.configureServer({
    config: { logger: { error() {} } },
    hot,
    httpServer,
    moduleGraph: {
      getModuleById() {
        lookups++;
        return undefined;
      },
    },
    waitForRequestsIdle: async () => {},
    watcher: new EventEmitter(),
  });
  hot.emit("teacss:css-ready");
  invalidationListeners[0]();

  await new Promise((resolve) => setTimeout(resolve, 120));

  expect(lookups).toEqual(1);
  httpServer.emit("close");
});

it("coalesces concurrent dev extractions before reloading the virtual stylesheet", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const hot = new EventEmitter();
  const httpServer = new EventEmitter();
  let invalidations = 0;
  let reloads = 0;
  const watcher = new EventEmitter();
  watcher.on("change", () => reloads++);

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });
  main.configureServer({
    hot,
    httpServer,
    moduleGraph: { getModuleById: () => ({ id: "/__tea.css", file: "/__tea.css", transformResult: {} }), invalidateModule: () => invalidations++ },
    waitForRequestsIdle: async () => {},
    watcher,
  });

  await Promise.all([main.transform('<div class="p:[11.125px]"></div>', join(root, "first.tsx")), main.transform('<div class="p:[12.25px]"></div>', join(root, "second.tsx"))]);
  await waitForEntryInvalidation();
  expect(invalidations).toEqual(1);
  expect(reloads).toEqual(0);

  hot.emit("teacss:css-ready");
  await waitForEntryInvalidation();

  expect(reloads).toEqual(1);
  httpServer.emit("close");
});

it("refreshes every environment's copy of the virtual stylesheet when a client is connected", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const hot = new EventEmitter();
  const httpServer = new EventEmitter();
  const order: string[] = [];
  const watcher = new EventEmitter();
  watcher.on("change", (file: string) => order.push(`change:${file}`));

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });
  main.configureServer({
    hot,
    httpServer,
    moduleGraph: { getModuleById: () => ({ id: "/__tea.css", file: "/__tea.css", transformResult: {} }), invalidateModule: () => order.push("invalidate") },
    reloadModule: async () => order.push("reload"),
    waitForRequestsIdle: async () => {},
    watcher,
  });

  hot.emit("teacss:css-ready");
  await main.transform('<div class="p:[13.375px]"></div>', join(root, "connected.tsx"));
  await waitForEntryInvalidation();

  // The refresh goes through the watcher, so every environment's plugins see a
  // stylesheet change the way they would for a file on disk — `reloadModule`
  // updates one environment and runs no hook, which left a framework's own
  // rendered-CSS cache stale. The graph invalidation comes first so the next
  // transform in any environment is fresh even where no watcher listens.
  expect(order).toEqual(["invalidate", "change:/__tea.css"]);
  httpServer.emit("close");
});

it("resolves only virtual:teacss.css, not the bare teacss.css", async () => {
  const main = pluginTeacss({ presets: [presetStandard()] })[0] as any;
  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: root });

  expect(await main.resolveId("virtual:teacss.css")).toBe("/__tea.css");
  expect(await main.resolveId("/virtual:teacss.css")).toBe("/__tea.css");
  expect(await main.resolveId("teacss.css")).toBeNull();
  expect(await main.resolveId("/teacss.css")).toBeNull();
});

it("scans source and serves generated CSS from the virtual entry", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: root });

  const resolved = await main.resolveId("virtual:teacss.css");
  expect(resolved).toBe("/__tea.css");

  await main.transform('<div class="p:4 bg-color:red-500"></div>', join(root, "demo.html"));

  const css = await main.load(resolved);
  expect(css).toContain("padding");
  expect(css).toContain("background-color");
});

it("reuses a generated CSS snapshot until source extraction invalidates it", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();
  const id = join(root, "snapshot.html");
  const httpServer = new EventEmitter();
  const server = {
    httpServer,
    moduleGraph: { getModuleById: () => undefined },
    ws: { send() {} },
  };

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });
  main.configureServer(server);
  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class="p:4"></div>', id);
  const generate = spyOn(ctx.generator, "generate");

  const first = await main.load(resolved);
  const repeated = await main.load(resolved);
  expect(repeated).toEqual(first);
  expect(generate.mock.calls.length).toEqual(1);

  await main.transform('<div class="p:4"></div>', id);
  const unchanged = await main.load(resolved);
  expect(unchanged).toEqual(first);
  expect(generate.mock.calls.length).toEqual(1);

  await main.transform('<div class="p:2"></div>', id);
  const changed = await main.load(resolved);
  expect(changed.includes(".p\\:2")).toEqual(true);
  expect(changed.includes(".p\\:4")).toEqual(false);
  expect(generate.mock.calls.length).toEqual(2);

  httpServer.emit("close");
  main.configureServer(server);
  const rebound = await main.load(resolved);
  expect(rebound).toEqual(changed);
  expect(generate.mock.calls.length).toEqual(3);
  generate.mockRestore();
});

it("reuses generated CSS when an HTML transform extracts the same tokens", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();
  const id = join(root, "snapshot-index.html");

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });
  const resolved = await main.resolveId("virtual:teacss.css");
  const html = '<div class="p:4"></div>';
  await main.transformIndexHtml.handler(html, { filename: id });
  const generate = spyOn(ctx.generator, "generate");

  const first = await main.load(resolved);
  await main.transformIndexHtml.handler(html, { filename: id });
  const unchanged = await main.load(resolved);

  expect(unchanged).toEqual(first);
  expect(generate.mock.calls.length).toEqual(1);
  generate.mockRestore();
});

it("reuses generated CSS after an unrelated file deletion", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });
  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class="p:4"></div>', join(root, "tracked.html"));
  const generate = spyOn(ctx.generator, "generate");

  const first = await main.load(resolved);
  await main.watchChange(join(root, "untracked.html"), { event: "delete" });
  const unchanged = await main.load(resolved);

  expect(unchanged).toEqual(first);
  expect(generate.mock.calls.length).toEqual(1);
  generate.mockRestore();
});

it("invalidates cached middleware CSS after source transforms and releases invalidation state on close", async () => {
  const projectRoot = configTempDir("middleware-css-cache-");
  const moduleId = join(projectRoot, "target.tsx");
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const ctx = (plugins[1] as any).api.getContext();
  const onInvalidate = ctx.onInvalidate.bind(ctx);
  let activeInvalidationBindings = 0;
  ctx.onInvalidate = (listener: () => void) => {
    activeInvalidationBindings++;
    const dispose = onInvalidate(listener);
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      activeInvalidationBindings--;
      dispose();
    };
  };
  const server = await createServer({
    configFile: false,
    logLevel: "silent",
    plugins,
    root: projectRoot,
    server: { middlewareMode: true },
  });
  const send = spyOn(server.ws, "send");
  try {
    expect(activeInvalidationBindings).toEqual(1);
    const main = plugins[0] as any;
    await main.transform('<div class="p:4"></div>', moduleId);
    const initial = await server.transformRequest("/__tea.css");
    expect(initial?.code.includes(".p\\\\:4")).toEqual(true);
    const broadcastsBeforeUpdate = send.mock.calls.length;

    await main.transform('<div class="p:2"></div>', moduleId);
    await new Promise((resolve) => setTimeout(resolve, 120));

    const updated = await server.transformRequest("/__tea.css");
    expect(updated?.code.includes(".p\\\\:2")).toEqual(true);
    expect(updated?.code.includes(".p\\\\:4")).toEqual(false);
    expect(send.mock.calls.length).toEqual(broadcastsBeforeUpdate);
  } finally {
    send.mockRestore();
    await server.close();
  }
  expect(activeInvalidationBindings).toEqual(0);
});

it("serves the resolved virtual stylesheet as a self-accepted ready-reporting module", async () => {
  const projectRoot = configTempDir("real-vite-hmr-");
  const moduleId = join(projectRoot, "target.tsx");
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const server = await createServer({
    configFile: false,
    logLevel: "silent",
    plugins,
    root: projectRoot,
    server: { middlewareMode: true },
  });
  try {
    const main = plugins[0] as any;
    await main.transform('<div class="p:[11.125px]"></div>', moduleId);
    const initial = await server.transformRequest("/__tea.css");
    expect(initial?.code.includes('import.meta.hot.send("teacss:css-ready")')).toEqual(true);
    await server.waitForRequestsIdle();
    await waitForEntryInvalidation();
    const virtualModule = server.moduleGraph.getModuleById("/__tea.css");
    expect(virtualModule?.id).toEqual("/__tea.css");

    await main.transform('<div class="p:[13.375px]"></div>', moduleId);
    const added = await main.load("/__tea.css");
    expect(added.includes(".p\\:\\[13\\.375px\\]")).toEqual(true);
    expect(added.includes(".p\\:\\[11\\.125px\\]")).toEqual(false);
    server.moduleGraph.invalidateModule(virtualModule!);
    const transformedAdded = await server.transformRequest("/__tea.css?t=1");
    expect(transformedAdded?.code.includes("13\\\\.375px")).toEqual(true);
    expect(transformedAdded?.code.includes('import.meta.hot.send("teacss:css-ready")')).toEqual(true);

    await main.transform("<div></div>", moduleId);
    const removed = await main.load("/__tea.css");
    expect(removed.includes(".p\\:\\[13\\.375px\\]")).toEqual(false);
    server.moduleGraph.invalidateModule(virtualModule!);
    const transformedRemoved = await server.transformRequest("/__tea.css?t=2");
    expect(transformedRemoved?.code.includes("13\\\\.375px")).toEqual(false);
  } finally {
    await server.close();
  }
});

it("refreshes generated CSS after public context state changes", async () => {
  const plugins = pluginTeacss({
    rules: [
      ["test:brand", { color: "red" }],
      ["test:other", { color: "green" }],
    ],
  });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });
  const resolved = await main.resolveId("virtual:teacss.css");
  expect(await main.load(resolved)).toEqual("");

  ctx.tokens.add("test:brand");
  const added = await main.load(resolved);
  expect(added.includes("color:red")).toEqual(true);

  ctx.tokens.delete("test:brand");
  ctx.tokens.add("test:other");
  const replaced = await main.load(resolved);
  expect(replaced.includes("color:green")).toEqual(true);
  expect(replaced.includes("color:red")).toEqual(false);

  await ctx.generator.setConfig({ rules: [["test:other", { color: "blue" }]] });
  const reconfigured = await main.load(resolved);
  expect(reconfigured.includes("color:blue")).toEqual(true);
  expect(reconfigured.includes("color:green")).toEqual(false);
});

it("removes tokens when a served module no longer contains them", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const id = join(root, "hot.tsx");

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: root });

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

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: root });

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

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: root });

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

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });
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

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root });
  const resolved = await main.resolveId("virtual:teacss.css");
  const stale = main.transform('<div class="p:4"></div>', id);
  await started;

  await main.watchChange(id, { event: "delete" });
  release();
  await stale;

  const css = await main.load(resolved);
  expect(css.includes(".p\\:4")).toEqual(false);
});

it("registers the CSS entry, package preset, and entry-discovery topology as watched files", async () => {
  const configRoot = configTempDir("config-watch-");
  const entry = join(configRoot, "index.css");
  writeFileSync(entry, '@presets "standard";\n@teacss;\n');
  const main = pluginTeacss()[0] as any;
  const watched: string[] = [];

  await main.configResolved({ css: { transformer: "postcss" }, command: "build", root: configRoot });
  await main.buildStart.call({
    addWatchFile(file: string) {
      watched.push(file);
    },
  });

  expect(watched).toEqual([entry, fileURLToPath(import.meta.resolve("@teacss/preset-standard")), join(configRoot, "package.json"), join(configRoot, "src", "index.css")]);
});

it("watches and reloads a local preset dependency graph", async () => {
  const configRoot = configTempDir("config-preset-graph-");
  const entry = join(configRoot, "index.css");
  const preset = join(configRoot, "preset.mjs");
  const dependency = join(configRoot, "dependency.mjs");
  writeFileSync(dependency, 'export const color = "red";\n');
  writeFileSync(preset, 'import { color } from "./dependency.mjs";\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
  const main = pluginTeacss()[0] as any;
  const watched: string[] = [];
  const id = join(configRoot, "app.tsx");

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
  await main.buildStart.call({
    addWatchFile(file: string) {
      watched.push(file);
    },
  });
  await main.transform('<div class="brand:rule"></div>', id);
  const resolved = await main.resolveId("virtual:teacss.css");

  expect(watched.includes(preset)).toEqual(true);
  expect(watched.includes(dependency)).toEqual(true);
  expect((await main.load(resolved)).includes("color:red")).toEqual(true);

  writeFileSync(dependency, 'export const color = "blue";\n');
  await main.watchChange.call({ addWatchFile() {} }, dependency, { event: "update" });

  const reloaded = await main.load(resolved);
  expect(reloaded.includes("color:blue")).toEqual(true);
  expect(reloaded.includes("color:red")).toEqual(false);
});

it("replaces stale preset graph sources while keeping the current graph and missing dependencies watched", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const configRoot = configTempDir("config-preset-graph-snapshot-");
  const entry = join(configRoot, "index.css");
  const preset = join(configRoot, "preset.mjs");
  const dependencyA = join(configRoot, "dependency-a.mjs");
  const dependencyB = join(configRoot, "dependency-b.mjs");
  const missingDependency = join(configRoot, "missing.mjs");
  const id = join(configRoot, "app.tsx");
  const controlKey = `__teacssViteGraphSnapshot:${configRoot}`;
  const control = { executions: 0 };
  (globalThis as Record<string, unknown>)[controlKey] = control;
  writeFileSync(dependencyA, 'export const color = "red";\n');
  writeFileSync(dependencyB, 'export const color = "blue";\n');
  writeFileSync(preset, `import { color } from "./dependency-a.mjs";\nconst control = globalThis[${JSON.stringify(controlKey)}];\ncontrol.executions += 1;\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n`);
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
  const main = pluginTeacss()[0] as any;

  try {
    await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
    await main.transform('<div class="brand:rule"></div>', id);
    const resolved = await main.resolveId("virtual:teacss.css");
    expect((await main.load(resolved)).includes("color:red")).toEqual(true);

    writeFileSync(preset, `import { color } from "./dependency-b.mjs";\nconst control = globalThis[${JSON.stringify(controlKey)}];\ncontrol.executions += 1;\nexport default { name: "brand", rules: [["brand:rule", { color }]] };\n`);
    const watchedAfterSwitch: string[] = [];
    await main.watchChange.call(
      {
        addWatchFile(file: string) {
          watchedAfterSwitch.push(file);
        },
      },
      preset,
      { event: "update" },
    );
    const executionsAfterSwitch = control.executions;
    expect(watchedAfterSwitch.includes(dependencyA)).toEqual(false);
    expect(watchedAfterSwitch.includes(dependencyB)).toEqual(true);

    writeFileSync(dependencyA, 'export const color = "orange";\n');
    await main.watchChange.call({ addWatchFile() {} }, dependencyA, { event: "update" });
    expect(control.executions).toEqual(executionsAfterSwitch);

    writeFileSync(dependencyB, 'export const color = "green";\n');
    await main.watchChange.call({ addWatchFile() {} }, dependencyB, { event: "update" });
    expect(control.executions).toEqual(executionsAfterSwitch + 1);
    expect((await main.load(resolved)).includes("color:green")).toEqual(true);

    writeFileSync(dependencyB, 'export { color } from "./missing.mjs";\n');
    const watchedWhileMissing: string[] = [];
    await main.watchChange.call(
      {
        addWatchFile(file: string) {
          watchedWhileMissing.push(file);
        },
      },
      dependencyB,
      { event: "update" },
    );
    expect(watchedWhileMissing.includes(missingDependency)).toEqual(true);

    writeFileSync(missingDependency, 'export const color = "purple";\n');
    await main.watchChange.call({ addWatchFile() {} }, missingDependency, { event: "create" });
    expect(control.executions).toEqual(executionsAfterSwitch + 2);
    expect((await main.load(resolved)).includes("color:purple")).toEqual(true);
    expect(reportError.mock.calls.length).toEqual(1);
    expect(reportError.mock.calls[0]?.[0]).toEqual("[@teacss/config] Error resolving config from the CSS entry:");
    expect(reportError.mock.calls[0]?.[1]).toBeTruthy();
  } finally {
    delete (globalThis as Record<string, unknown>)[controlKey];
  }
});

it("keeps the last CSS snapshot while a configuration reload is pending", async () => {
  const configRoot = configTempDir("config-pending-snapshot-");
  const entry = join(configRoot, "index.css");
  const preset = join(configRoot, "preset.mjs");
  const id = join(configRoot, "app.tsx");
  const controlKey = `__teacssViteReloadControl:${configRoot}`;
  let markStarted!: () => void;
  let release!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  (globalThis as Record<string, unknown>)[controlKey] = { markStarted, pending };
  writeFileSync(preset, 'export default { name: "initial", rules: [["brand:rule", { color: "red" }]] };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
  const main = pluginTeacss()[0] as any;

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
  await main.transform('<div class="brand:rule"></div>', id);
  const resolved = await main.resolveId("virtual:teacss.css");
  expect((await main.load(resolved)).includes("color:red")).toEqual(true);

  writeFileSync(preset, `const control = globalThis[${JSON.stringify(controlKey)}];\nexport default { name: "pending", presets: [async () => { control.markStarted(); await control.pending; return { name: "ready" }; }], rules: [["brand:rule", { color: "blue" }]] };\n`);
  const reload = main.watchChange.call({ addWatchFile() {} }, preset, { event: "update" });
  await started;

  try {
    const css = await main.load(resolved);
    expect(css.includes("color:red")).toEqual(true);
    expect(css.includes("color:blue")).toEqual(false);

    release();
    await reload;
    expect((await main.load(resolved)).includes("color:blue")).toEqual(true);
  } finally {
    release();
    await reload.catch(() => {});
    delete (globalThis as Record<string, unknown>)[controlKey];
  }
});

it("keeps the last CSS snapshot when a configuration reload fails", async () => {
  const configRoot = configTempDir("config-failed-snapshot-");
  const entry = join(configRoot, "index.css");
  const id = join(configRoot, "app.tsx");
  let failReplay = false;
  writeFileSync(entry, '@presets "standard";\n@teacss;\n');
  const main = pluginTeacss(undefined, {
    transformers: [
      {
        name: "failed-config-replay-test",
        idFilter: (moduleId) => moduleId.endsWith(".tsx"),
        transform() {
          if (failReplay) throw new Error("broken configuration replay");
        },
      },
    ],
  })[0] as any;

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
  await main.transform('<div class="p:4"></div>', id);
  const resolved = await main.resolveId("virtual:teacss.css");
  expect((await main.load(resolved)).includes(".p\\:4")).toEqual(true);

  failReplay = true;
  writeFileSync(entry, '@presets "standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  await expect(main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" })).rejects.toThrow("broken configuration replay");

  const css = await main.load(resolved);
  expect(css.includes(".p\\:4")).toEqual(true);
});

it("watches recovery sources after staging fails and replays when a missing preset is created", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const configRoot = configTempDir("config-failed-recovery-watch-");
  const entry = join(configRoot, "index.css");
  const initialPreset = join(configRoot, "initial.mjs");
  const missingPreset = join(configRoot, "missing.mjs");
  const id = join(configRoot, "app.tsx");
  const moduleNode = { url: "/app.tsx" };
  const invalidated: object[] = [];
  const watched: string[] = [];
  let failReplay = false;
  let revision = "initial";
  writeFileSync(initialPreset, 'export default { name: "initial", rules: [["brand:rule", { color: "red" }]] };\n');
  writeFileSync(entry, '@presets "./initial.mjs";\n@teacss;\n');
  const main = pluginTeacss(undefined, {
    transformers: [
      {
        name: "failed-recovery-watch-test",
        idFilter: (moduleId) => moduleId === id,
        transform(code) {
          code.appendLeft(code.original.length, `-${revision}`);
          if (failReplay) throw new Error("broken recovery staging");
        },
      },
    ],
  })[0] as any;

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
  main.configureServer({
    moduleGraph: {
      getModuleById(moduleId: string) {
        return moduleId === id ? moduleNode : undefined;
      },
      invalidateModule(module: object) {
        invalidated.push(module);
      },
    },
    ws: { send() {} },
  });
  expect((await main.transform('<div class="brand:rule"></div>', id)).code.endsWith("-initial")).toEqual(true);
  const resolved = await main.resolveId("virtual:teacss.css");
  expect((await main.load(resolved)).includes("color:red")).toEqual(true);

  revision = "candidate";
  failReplay = true;
  writeFileSync(entry, '@presets "./missing.mjs";\n@teacss;\n');
  await expect(
    main.watchChange.call(
      {
        addWatchFile(file: string) {
          watched.push(file);
        },
      },
      entry,
      { event: "update" },
    ),
  ).rejects.toThrow("broken recovery staging");

  expect(watched.includes(missingPreset)).toEqual(true);
  expect(invalidated).toEqual([]);
  const failedCss = await main.load(resolved);
  expect(failedCss.includes("color:red")).toEqual(true);
  expect(failedCss.includes("color:blue")).toEqual(false);

  failReplay = false;
  writeFileSync(missingPreset, 'export default { name: "recovered", rules: [["brand:rule", { color: "blue" }]] };\n');
  await main.watchChange.call({ addWatchFile() {} }, missingPreset, { event: "create" });

  const recoveredCss = await main.load(resolved);
  expect(recoveredCss.includes("color:blue")).toEqual(true);
  expect(recoveredCss.includes("color:red")).toEqual(false);
  expect(invalidated).toEqual([moduleNode]);
  expect(reportError.mock.calls.length).toEqual(1);
  expect(reportError.mock.calls[0]?.[0]).toEqual("[@teacss/config] Error resolving config from the CSS entry:");
  expect(reportError.mock.calls[0]?.[1] instanceof Error).toEqual(true);
});

it("recovers when a previously missing local preset is created", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const configRoot = configTempDir("config-missing-preset-");
  const entry = join(configRoot, "index.css");
  const initialPreset = join(configRoot, "initial.mjs");
  const missingPreset = join(configRoot, "missing.mjs");
  writeFileSync(initialPreset, 'export default { name: "initial", rules: [["brand:rule", { color: "red" }]] };\n');
  writeFileSync(entry, '@presets "./initial.mjs";\n@teacss;\n');
  const main = pluginTeacss()[0] as any;
  const id = join(configRoot, "app.tsx");

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
  await main.transform('<div class="brand:rule"></div>', id);
  const resolved = await main.resolveId("virtual:teacss.css");
  expect((await main.load(resolved)).includes("color:red")).toEqual(true);

  writeFileSync(entry, '@presets "./missing.mjs";\n@teacss;\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });
  writeFileSync(missingPreset, 'export default { name: "created", rules: [["brand:rule", { color: "blue" }]] };\n');
  await main.watchChange.call({ addWatchFile() {} }, missingPreset, { event: "create" });

  const recovered = await main.load(resolved);
  expect(recovered.includes("color:blue")).toEqual(true);
  expect(recovered.includes("color:red")).toEqual(false);
  expect(reportError.mock.calls.length).toEqual(1);
  expect(reportError.mock.calls[0]?.[0]).toEqual("[@teacss/config] Error resolving config from the CSS entry:");
  expect(reportError.mock.calls[0]?.[1] instanceof Error).toEqual(true);
});

it("keeps CSS entry discovery when only Vite options are passed", async () => {
  const configRoot = configTempDir("config-vite-options-");
  writeFileSync(join(configRoot, "index.css"), '@presets "standard";\n@custom { --color-brand-500: #abcabc; }\n@teacss;\n');
  const plugins = pluginTeacss({ lightningcss: false, mode: "global" });
  const main = plugins[0] as any;
  const api = (plugins[1] as any).api;

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });

  expect((await api.getContext().getConfig()).theme?.colors?.brand?.["500"]).toEqual("#abcabc");
});

it("reloads when a higher-priority CSS entry is added", async () => {
  const configRoot = configTempDir("config-priority-");
  const fallbackEntry = join(configRoot, "src", "index.css");
  const primaryEntry = join(configRoot, "index.css");
  mkdirSync(join(configRoot, "src"), { recursive: true });
  writeFileSync(fallbackEntry, '@presets "standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
  const main = pluginTeacss()[0] as any;
  const id = join(configRoot, "app.tsx");

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class="bg-color:brand-500"></div>', id);
  expect((await main.load(resolved)).includes("#111111")).toEqual(true);

  writeFileSync(primaryEntry, '@presets "standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  await main.watchChange.call({ addWatchFile() {} }, primaryEntry, { event: "create" });

  const css = await main.load(resolved);
  expect(css.includes("#222222")).toEqual(true);
  expect(css.includes("#111111")).toEqual(false);
});

it("reloads the CSS configuration entry when it changes", async () => {
  const configRoot = configTempDir("config-reload-");
  const entry = join(configRoot, "index.css");
  writeFileSync(entry, '@presets "standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
  const main = pluginTeacss()[0] as any;
  const id = join(configRoot, "app.tsx");

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });

  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class="bg-color:brand-500"></div>', id);
  expect((await main.load(resolved)).includes("#111111")).toEqual(true);

  writeFileSync(entry, '@presets "standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });

  const css = await main.load(resolved);
  expect(css.includes("#222222")).toEqual(true);
  expect(css.includes("#111111")).toEqual(false);
});

it("replays source transformers after the CSS configuration reloads", async () => {
  const configRoot = configTempDir("config-transform-replay-");
  const entry = join(configRoot, "index.css");
  const id = join(configRoot, "app.tsx");
  writeFileSync(entry, '@presets "standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');
  const plugins = pluginTeacss();
  const main = plugins[0] as any;

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
  const resolved = await main.resolveId("virtual:teacss.css");
  await main.transform('<div class=":css-card: d:flex"></div>', id);
  expect((await main.load(resolved)).includes("display:flex")).toEqual(true);

  writeFileSync(entry, '@presets "standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });

  const css = await main.load(resolved);
  expect(css.includes(".css-card")).toEqual(true);
  expect(css.includes("display:flex")).toEqual(true);
});

it("restores an unchanged module after the pipeline excludes and then includes it", async () => {
  const configRoot = configTempDir("config-filter-reinclude-");
  const entry = join(configRoot, "index.css");
  const preset = join(configRoot, "preset.mjs");
  const id = join(configRoot, "included.tsx");
  const source = '<div class="brand:rule"></div>';
  writeFileSync(preset, 'export default { name: "filtered", content: { pipeline: { include: [/included[.]tsx$/] } }, rules: [["brand:rule", { color: "red" }]] };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
  const plugins = pluginTeacss(undefined, {
    transformers: [
      {
        name: "pipeline-marker",
        transform(code) {
          code.appendLeft(code.original.length, "/* pipeline-active */");
        },
      },
    ],
  });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
  const resolved = await main.resolveId("virtual:teacss.css");
  const initial = await main.transform(source, id);
  expect(initial.code.includes("pipeline-active")).toEqual(true);
  expect(ctx.tokens.has("brand:rule")).toEqual(true);

  writeFileSync(preset, 'export default { name: "filtered", content: { pipeline: { include: [/other[.]tsx$/] } }, rules: [["brand:rule", { color: "red" }]] };\n');
  await main.watchChange.call({ addWatchFile() {} }, preset, { event: "update" });
  expect(ctx.modules.has(id)).toEqual(false);
  expect(ctx.tokens.has("brand:rule")).toEqual(false);
  expect((await main.load(resolved)).includes("color:red")).toEqual(false);

  writeFileSync(preset, 'export default { name: "filtered", content: { pipeline: { include: [/included[.]tsx$/] } }, rules: [["brand:rule", { color: "red" }]] };\n');
  await main.watchChange.call({ addWatchFile() {} }, preset, { event: "update" });

  expect(ctx.modules.get(id)?.includes("pipeline-active")).toEqual(true);
  expect(ctx.tokens.has("brand:rule")).toEqual(true);
  expect((await main.load(resolved)).includes("color:red")).toEqual(true);
});

it("activates an unchanged module that the initial pipeline excluded", async () => {
  const configRoot = configTempDir("config-filter-initially-excluded-");
  const entry = join(configRoot, "index.css");
  const preset = join(configRoot, "preset.mjs");
  const id = join(configRoot, "app.tsx");
  const source = '<div class="brand:rule"></div>';
  writeFileSync(preset, 'export default { name: "filtered", content: { pipeline: { include: [/other[.]tsx$/] } }, rules: [["brand:rule", { color: "red" }]] };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
  const plugins = pluginTeacss(undefined, {
    transformers: [
      {
        name: "pipeline-marker",
        transform(code) {
          code.appendLeft(code.original.length, "/* pipeline-active */");
        },
      },
    ],
  });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();
  const invalidated: object[] = [];
  const messages: Array<{ type: string }> = [];
  const moduleNode = { url: "/app.tsx" };

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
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
  expect(await main.transform(source, id)).toEqual(null);
  expect(ctx.modules.has(id)).toEqual(false);
  expect(ctx.tokens.has("brand:rule")).toEqual(false);

  writeFileSync(preset, 'export default { name: "filtered", content: { pipeline: { include: [/app[.]tsx$/] } }, rules: [["brand:rule", { color: "red" }]] };\n');
  await main.watchChange.call({ addWatchFile() {} }, preset, { event: "update" });

  expect(ctx.modules.get(id)?.includes("pipeline-active")).toEqual(true);
  expect(ctx.tokens.has("brand:rule")).toEqual(true);
  expect((await main.load(await main.resolveId("virtual:teacss.css"))).includes("color:red")).toEqual(true);
  expect(invalidated).toEqual([moduleNode]);
  expect(messages.some((message) => message.type === "full-reload")).toEqual(true);
});

it("invalidates cached id-filtered transformer output across reloads while the global pipeline excludes the module", async () => {
  const configRoot = configTempDir("config-excluded-transform-output-");
  const entry = join(configRoot, "index.css");
  const preset = join(configRoot, "preset.mjs");
  const id = join(configRoot, "hidden.tsx");
  writeFileSync(preset, 'export default { name: "filtered", content: { pipeline: { include: [/visible[.]tsx$/] } } };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
  let revision = "first";
  const plugins = pluginTeacss(undefined, {
    transformers: [
      {
        name: "excluded-id-filtered-output",
        idFilter: (moduleId) => moduleId === id,
        transform(code) {
          code.appendLeft(code.original.length, `-${revision}`);
        },
      },
    ],
  });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();
  const invalidated: object[] = [];
  const messages: Array<{ type: string }> = [];
  const moduleNode = { url: "/hidden.tsx" };

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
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

  const initial = await main.transform("source", id);
  expect(initial.code).toEqual("source-first");
  expect(ctx.modules.has(id)).toEqual(false);

  revision = "second";
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n/* second */\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });
  expect(ctx.modules.has(id)).toEqual(false);
  expect(invalidated).toEqual([moduleNode]);

  revision = "third";
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n/* third */\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });
  expect(ctx.modules.has(id)).toEqual(false);
  expect(invalidated).toEqual([moduleNode, moduleNode]);
  expect(messages.filter((message) => message.type === "full-reload").length).toEqual(2);

  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n/* unchanged output */\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });
  expect(invalidated).toEqual([moduleNode, moduleNode]);
});

it("invalidates a module when config replay recovers its first failed transform", async () => {
  const configRoot = configTempDir("config-first-transform-recovery-");
  const entry = join(configRoot, "index.css");
  const preset = join(configRoot, "preset.mjs");
  const id = join(configRoot, "recover.tsx");
  writeFileSync(preset, 'export default { name: "recovery" };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
  let shouldFail = true;
  const plugins = pluginTeacss(undefined, {
    transformers: [
      {
        name: "first-transform-recovery",
        idFilter: (moduleId) => moduleId === id,
        transform(code) {
          if (shouldFail) throw new Error("initial transform failed");
          code.appendLeft(code.original.length, "-recovered");
        },
      },
    ],
  });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();
  const invalidated: object[] = [];
  const messages: Array<{ type: string }> = [];
  const moduleNode = { url: "/recover.tsx" };

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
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

  await expect(main.transform("source", id)).rejects.toThrow("initial transform failed");
  expect(ctx.modules.has(id)).toEqual(false);

  shouldFail = false;
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n/* recovered */\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });

  expect(ctx.modules.get(id)).toEqual("source-recovered");
  expect(invalidated).toEqual([moduleNode]);
  expect(messages.some((message) => message.type === "full-reload")).toEqual(true);
});

it("invalidates Vite modules when configuration replay changes transformed code", async () => {
  const configRoot = configTempDir("config-transform-output-");
  const entry = join(configRoot, "index.css");
  const id = join(configRoot, "app.tsx");
  writeFileSync(entry, '@presets "standard";\n@teacss;\n');
  let revision = 0;
  const plugins = pluginTeacss(undefined, {
    transformers: [
      {
        name: "config-sensitive-output-test",
        idFilter: (moduleId) => moduleId.endsWith(".tsx"),
        transform(code) {
          code.appendLeft(code.original.length, `/* config-revision:${revision} */`);
        },
      },
    ],
  });
  const main = plugins[0] as any;
  const invalidated: object[] = [];
  const messages: Array<{ type: string }> = [];
  const moduleNode = { url: "/app.tsx" };

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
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

  revision = 1;
  writeFileSync(entry, '@presets "standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  await main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });

  expect(invalidated).toEqual([moduleNode]);
  expect(messages.some((message) => message.type === "full-reload")).toEqual(true);
});

it("finishes in-flight transforms before configuration replay", async () => {
  const configRoot = configTempDir("config-transform-pending-");
  const entry = join(configRoot, "index.css");
  const id = join(configRoot, "app.tsx");
  writeFileSync(entry, '@presets "standard";\n@teacss;\n');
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

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: configRoot });
  const transform = main.transform('<div class="p:4"></div>', id);
  await started;

  writeFileSync(entry, '@presets "standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n');
  const reload = main.watchChange.call({ addWatchFile() {} }, entry, { event: "update" });
  await Promise.resolve();
  release();
  await Promise.all([transform, reload]);

  expect(events).toEqual(["transform", "transform", "remove"]);
});

it("inlines @apply (incl. conditions) in .css via the directives transformer", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: root });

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

  await main.configResolved({ css: { transformer: "postcss" }, command: "serve", root: root });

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

  await main.configResolved({ css: { transformer: "postcss" }, command: "build", root: root });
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
  await main.generateBundle.call(fontAssetContext(), {}, bundle);

  expect(bundle["a.css"].source).toContain("padding");
  expect(bundle["a.css"].source).not.toContain("teacss-placeholder");
  expect(bundle["a.css"].source.match(/\.p\\:4\{/g)?.length).toEqual(2);
  expect(bundle["b.css"].source).toContain("padding");
  expect(bundle["b.css"].source).not.toContain("teacss-placeholder");
  expect(bundle["image.bin"].source).toEqual(binaryAsset);
});

it("replaces the completed CSS hash when a watch rebuild finishes scanning", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const api = plugins[1] as any;
  const buildContext = { addWatchFile() {} };
  const moduleId = join(root, "watch-build.html");

  await main.configResolved({ css: { transformer: "postcss" }, command: "build", root });
  const resolved = await main.resolveId("virtual:teacss.css");

  main.buildStart.call(buildContext);
  await main.load(resolved);
  await main.transform('<div class="p:4"></div>', moduleId);
  await main.buildEnd.call({ ...fontAssetContext(), getModuleInfo: () => ({}) });
  const firstHash = api.augmentChunkHash();

  main.buildStart.call(buildContext);
  expect(api.augmentChunkHash()).toEqual(undefined);
  await main.load(resolved);
  await main.transform('<div class="p:2"></div>', moduleId);
  await main.buildEnd.call({ ...fontAssetContext(), getModuleInfo: () => ({}) });
  const secondHash = api.augmentChunkHash();

  expect(typeof firstHash).toEqual("string");
  expect(typeof secondHash).toEqual("string");
  expect(firstHash === secondHash).toEqual(false);
});

it("removes production tokens from modules that leave the watch graph", async () => {
  const plugins = pluginTeacss({
    presets: [presetStandard()],
    content: { filesystem: [] },
  });
  const main = plugins[0] as any;
  const buildContext = { addWatchFile() {} };
  const detachedId = join(root, "detached.tsx");
  const activeId = join(root, "active.tsx");

  await main.configResolved({ css: { transformer: "postcss" }, command: "build", root });
  const resolved = await main.resolveId("virtual:teacss.css");

  main.buildStart.call(buildContext);
  const firstPlaceholder = await main.load(resolved);
  await main.transform('<div class="p:4"></div>', detachedId);
  await main.transform('<div class="m:2"></div>', activeId);
  await main.buildEnd.call({ ...fontAssetContext(), getModuleInfo: () => ({}), getModuleIds: () => [resolved, detachedId, activeId].values() });
  const firstBundle: Record<string, any> = {
    "entry.css": { type: "asset", fileName: "entry.css", source: firstPlaceholder },
  };
  await main.generateBundle.call(fontAssetContext(), {}, firstBundle);
  expect(firstBundle["entry.css"].source.includes(".p\\:4")).toEqual(true);
  expect(firstBundle["entry.css"].source.includes(".m\\:2")).toEqual(true);

  main.buildStart.call(buildContext);
  const secondPlaceholder = await main.load(resolved);
  await main.transform('<div class="m:2"></div>', activeId);
  await main.buildEnd.call({ ...fontAssetContext(), getModuleInfo: () => ({}), getModuleIds: () => [resolved, activeId].values() });
  const secondBundle: Record<string, any> = {
    "entry.css": { type: "asset", fileName: "entry.css", source: secondPlaceholder },
  };
  await main.generateBundle.call(fontAssetContext(), {}, secondBundle);
  expect(secondBundle["entry.css"].source.includes(".p\\:4")).toEqual(false);
  expect(secondBundle["entry.css"].source.includes(".m\\:2")).toEqual(true);
});

it("reconciles production modules when the virtual entry leaves the watch graph", async () => {
  const plugins = pluginTeacss({
    presets: [presetStandard()],
    content: { filesystem: [] },
  });
  const main = plugins[0] as any;
  const api = plugins[1] as any;
  const ctx = api.api.getContext();
  const buildContext = { addWatchFile() {} };
  const detachedId = join(root, "detached-with-entry.tsx");

  await main.configResolved({ css: { transformer: "postcss" }, command: "build", root });
  const resolved = await main.resolveId("virtual:teacss.css");

  main.buildStart.call(buildContext);
  await main.load(resolved);
  await main.transform('<div class="p:4"></div>', detachedId);
  await main.buildEnd.call({ ...fontAssetContext(), getModuleInfo: () => ({}), getModuleIds: () => [resolved, detachedId].values() });
  expect(ctx.modules.has(detachedId)).toEqual(true);

  main.buildStart.call(buildContext);
  await main.buildEnd.call({ ...fontAssetContext(), getModuleInfo: () => null, getModuleIds: () => [].values() });

  expect(ctx.modules.has(detachedId)).toEqual(false);
  expect(api.augmentChunkHash()).toEqual(undefined);
});

it("preserves transformer-owned modules outside the Rollup graph", async () => {
  const activeId = join(root, "transformer-owner.tsx");
  const virtualId = join(root, "transformer-owner.virtual.tsx");
  const plugins = pluginTeacss({
    presets: [presetStandard()],
    content: { filesystem: [] },
    transformers: [
      {
        name: "virtual-content",
        async transform(_code, id, context) {
          if (id === activeId) await context.extract('<div class="m:2"></div>', virtualId);
        },
      },
    ],
  });
  const main = plugins[0] as any;

  await main.configResolved({ css: { transformer: "postcss" }, command: "build", root });
  const resolved = await main.resolveId("virtual:teacss.css");
  main.buildStart.call({ addWatchFile() {} });
  const placeholder = await main.load(resolved);
  await main.transform('<div class="p:4"></div>', activeId);
  await main.buildEnd.call({ ...fontAssetContext(), getModuleInfo: () => ({}), getModuleIds: () => [resolved, activeId].values() });

  const bundle: Record<string, any> = {
    "entry.css": { type: "asset", fileName: "entry.css", source: placeholder },
  };
  await main.generateBundle.call(fontAssetContext(), {}, bundle);

  expect(bundle["entry.css"].source.includes(".p\\:4")).toEqual(true);
  expect(bundle["entry.css"].source.includes(".m\\:2")).toEqual(true);
});

it("finalizes the production CSS hash before output rendering begins", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const api = plugins[1] as any;
  const moduleId = join(root, "build-end.html");

  await main.configResolved({ css: { transformer: "postcss" }, command: "build", root });
  const resolved = await main.resolveId("virtual:teacss.css");

  main.buildStart.call({ addWatchFile() {} });
  await main.load(resolved);
  await main.transform('<div class="p:4"></div>', moduleId);
  await main.buildEnd.call({ ...fontAssetContext(), getModuleInfo: () => ({}) });

  expect(typeof api.augmentChunkHash()).toEqual("string");
});

it("rehashes a cached virtual stylesheet that remains in the production watch graph", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const api = plugins[1] as any;
  const buildContext = { addWatchFile() {} };
  const moduleId = join(root, "cached-watch-build.html");

  await main.configResolved({ css: { transformer: "postcss" }, command: "build", root });
  const resolved = await main.resolveId("virtual:teacss.css");

  main.buildStart.call(buildContext);
  await main.load(resolved);
  await main.transform('<div class="p:4"></div>', moduleId);
  await main.buildEnd.call({ ...fontAssetContext(), getModuleInfo: () => ({}) });
  const initialHash = api.augmentChunkHash();

  main.buildStart.call(buildContext);
  await main.transform('<div class="p:2"></div>', moduleId);
  await main.buildEnd.call({
    ...fontAssetContext(),
    getModuleInfo(id: string) {
      return id === resolved ? {} : null;
    },
  });
  const cachedHash = api.augmentChunkHash();

  expect(typeof initialHash).toEqual("string");
  expect(typeof cachedHash).toEqual("string");
  expect(cachedHash === initialHash).toEqual(false);

  main.buildStart.call(buildContext);
  await main.buildEnd.call({ ...fontAssetContext(), getModuleInfo: () => null });
  expect(api.augmentChunkHash()).toEqual(undefined);
});

it("hashes and optimizes the final generated CSS after collecting every module", async () => {
  const projectRoot = configTempDir("production-css-pipeline-");
  const sourceDir = join(projectRoot, "src");
  const outputDir = join(projectRoot, "dist");
  mkdirSync(sourceDir, { recursive: true });
  writeFileSync(join(projectRoot, "index.html"), '<div id="app"></div><script type="module" src="/src/main.jsx"></script>');
  writeFileSync(join(sourceDir, "late.jsx"), 'document.querySelector("#app").className += " m:2";');

  const runBuild = async (mainSource: string) => {
    writeFileSync(join(sourceDir, "main.jsx"), mainSource);
    await build({
      build: { emptyOutDir: true, outDir: outputDir, sourcemap: true },
      logLevel: "silent",
      plugins: pluginTeacss({ presets: [presetStandard()] }),
      root: projectRoot,
    });
    const assetFiles = readdirSync(join(outputDir, "assets"));
    const cssFiles = assetFiles.filter((file) => file.endsWith(".css"));
    const cssFile = cssFiles[0];
    expect(cssFile === undefined).toEqual(false);
    return {
      assetFiles,
      css: readFileSync(join(outputDir, "assets", cssFile!), "utf8"),
      cssFiles,
      file: cssFile!,
      html: readFileSync(join(outputDir, "index.html"), "utf8"),
    };
  };

  const first = await runBuild('import "virtual:teacss.css"; import "./late.jsx"; document.querySelector("#app").className = "p:4";');
  const second = await runBuild('import "virtual:teacss.css"; import "./late.jsx"; document.querySelector("#app").className = "p:2";');

  expect(first.css.includes(".p\\:4")).toEqual(true);
  expect(first.css.includes(".m\\:2")).toEqual(true);
  expect(first.cssFiles).toEqual([first.file]);
  expect(first.html.includes(first.file)).toEqual(true);
  expect(second.file === first.file).toEqual(false);
  expect(first.css.includes("/* layer:")).toEqual(false);
  // Late-generated CSS must not publish a stale sourcemap even with sourcemaps on.
  expect(first.css.includes("sourceMappingURL")).toEqual(false);
  expect(first.assetFiles.filter((file) => file.endsWith(".css.map"))).toEqual([]);
  expect(second.css.includes(".p\\:2")).toEqual(true);
  expect(second.css.includes(".m\\:2")).toEqual(true);
  expect(second.cssFiles).toEqual([second.file]);
  expect(second.html.includes(second.file)).toEqual(true);
  expect(second.css.includes("/* layer:")).toEqual(false);
});

it("ships on-demand @apply dependencies in CSS modules and removes them after replacement", async () => {
  const projectRoot = configTempDir("production-apply-dependencies-");
  const outputDir = join(projectRoot, "dist");
  const stylesheet = join(projectRoot, "component.css");
  writeFileSync(join(projectRoot, "index.html"), '<div class="btn"></div><script type="module" src="/main.js"></script>');
  writeFileSync(join(projectRoot, "main.js"), 'import "virtual:teacss.css"; import "./component.css";');
  const plugins = pluginTeacss({ presets: [presetStandard({ preflight: "on-demand" })], content: { filesystem: [] } });
  const runBuild = async (css: string) => {
    writeFileSync(stylesheet, css);
    await build({
      configFile: false,
      build: { emptyOutDir: true, outDir: outputDir, cssMinify: false },
      logLevel: "silent",
      plugins,
      root: projectRoot,
    });
    return readdirSync(join(outputDir, "assets"))
      .filter((file) => file.endsWith(".css"))
      .map((file) => readFileSync(join(outputDir, "assets", file), "utf8"))
      .join("\n");
  };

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
});

it("keeps on-demand @apply theme dependencies global inside CSS Modules", async () => {
  const projectRoot = configTempDir("production-apply-css-modules-");
  const outputDir = join(projectRoot, "dist");
  writeFileSync(join(projectRoot, "index.html"), '<html data-css-appearance="dark"><body><div id="app"></div><script type="module" src="/main.js"></script></body></html>');
  writeFileSync(join(projectRoot, "main.js"), 'import "virtual:teacss.css"; import styles from "./styles.module.css"; document.getElementById("app").className = styles.panel; console.log(styles);');
  writeFileSync(join(projectRoot, "styles.module.css"), ".panel { @apply bg-color:$color-ring; }.conditioned { @apply opacity:50@dark; }.grouped { @apply opacity:50@group-hover; }.peered { @apply opacity:50@peer-checked; }");
  const { config } = await resolveEntryConfig('@presets "standard"; @primary "green";', import.meta.dir);
  await build({
    configFile: false,
    build: { outDir: outputDir, cssMinify: false, minify: false },
    logLevel: "silent",
    root: projectRoot,
    plugins: pluginTeacss({
      ...config,
      presets: [presetStandard({ preflight: "on-demand", modeSelectors: { dark: ".night", light: ".day" } }), ...config.presets!],
      content: { filesystem: [] },
      theme: {
        colors: { primary: { "500": "red" } },
        semanticColors: { ring: "var(--color-primary-500)" },
        modes: { dark: { colors: { primary: { "500": "blue" } } } },
      },
    }),
  });
  const assets = readdirSync(join(outputDir, "assets"));
  const css = assets
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(outputDir, "assets", file), "utf8"))
    .join("\n");
  const js = assets
    .filter((file) => file.endsWith(".js"))
    .map((file) => readFileSync(join(outputDir, "assets", file), "utf8"))
    .join("\n");
  const panel = js.match(/panel:\s*"([^"]+)"/)?.[1];

  const conditioned = js.match(/conditioned:\s*"([^"]+)"/)?.[1];

  expect(typeof conditioned).toEqual("string");
  expect(conditioned === "conditioned").toEqual(false);
  expect(css.includes(`.${conditioned}`)).toEqual(true);
  expect(typeof panel).toEqual("string");
  expect(panel === "panel").toEqual(false);
  expect(css.includes(`.${panel}`)).toEqual(true);
  expect(css.includes("var(--color-ring)")).toEqual(true);
  expect(css.includes('[data-css-appearance="dark"]')).toEqual(true);
  expect(css.includes(".night")).toEqual(true);
  expect(css.includes(".day")).toEqual(true);
  expect(/--color-primary-500:\s*blue/.test(css)).toEqual(true);
  expect(css.includes('[data-css-primary="green"]')).toEqual(true);
  expect(css.includes("[data-css-group]")).toEqual(true);
  expect(css.includes("[data-css-peer]")).toEqual(true);
  expect(/\[data-(?:theme|mode|group|peer)(?:[\]~=\s])/.test(css)).toEqual(false);
  expect(/--color-primary-500:\s*var\(--color-green-500\)/.test(css)).toEqual(true);
  expect(/\b(?:night|day)\s*:/.test(js)).toEqual(false);
  expect(js.includes('"theme-ocean":')).toEqual(false);
  expect(css.includes(":global(")).toEqual(false);
});

it("preserves root language selectors and local apply hosts through LightningCSS Modules and minification", async () => {
  const projectRoot = configTempDir("production-lang-css-modules-");
  const outputDir = join(projectRoot, "dist");
  writeFileSync(join(projectRoot, "index.html"), '<html lang="zh-CN"><body><div id="app"></div><script type="module" src="/main.js"></script></body></html>');
  writeFileSync(join(projectRoot, "main.js"), 'import "virtual:teacss.css"; import styles from "./styles.module.css"; document.getElementById("app").className = styles.panel; console.log(styles);');
  writeFileSync(join(projectRoot, "styles.module.css"), ".panel{@apply localized;}.fallback{@apply opacity:50@!lang-zh-Hans;}.conditioned{@apply m:2@lang-zh-CN@dark;}");
  await build({
    configFile: false,
    build: { outDir: outputDir, cssMinify: "lightningcss", minify: false },
    logLevel: "silent",
    root: projectRoot,
    plugins: pluginTeacss({
      presets: [presetStandard({ preflight: "on-demand" })],
      shortcuts: { localized: "p:4@lang-zh-CN" },
      content: { filesystem: [] },
    }),
  });
  const assets = readdirSync(join(outputDir, "assets"));
  const css = assets
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(outputDir, "assets", file), "utf8"))
    .join("\n");
  const js = assets
    .filter((file) => file.endsWith(".js"))
    .map((file) => readFileSync(join(outputDir, "assets", file), "utf8"))
    .join("\n");
  for (const name of ["panel", "fallback", "conditioned"]) {
    const exported = js.match(new RegExp(`${name}:\\s*"([^"]+)"`))?.[1];
    expect(typeof exported).toEqual("string");
    expect(exported === name).toEqual(false);
    expect(css).toContain(`.${exported}`);
  }
  expect(css).toContain(":is(:where(html:root)[lang=zh-cn i],:where(html:root)[lang=zh-cn i] *)");
  expect(css).toContain(":not(:is(:where(html:root)[lang=zh-hans i],:where(html:root)[lang=zh-hans i] *))");
  expect(css).not.toContain("@scope");
  expect(css).toContain("html[data-css-appearance=dark]");
  expect(css).toContain("var(--spacing)");
  expect(css).not.toContain("@apply");
  expect(css).not.toContain(":global(");
  expect(js).not.toMatch(/\b(?:lang|html|localized)\s*:/);
});

it("rehashes dynamic import chunks when late-generated CSS changes their references", async () => {
  const projectRoot = configTempDir("production-dynamic-css-hash-");
  const sourceDir = join(projectRoot, "src");
  const outputDir = join(projectRoot, "dist");
  mkdirSync(sourceDir, { recursive: true });
  writeFileSync(join(sourceDir, "main.js"), 'import("./style.js");');
  writeFileSync(join(sourceDir, "style.js"), 'import "virtual:teacss.css"; export const loaded = true;');

  const runBuild = async (token: string) => {
    writeFileSync(join(projectRoot, "index.html"), `<div class="${token}"></div><script type="module" src="/src/main.js"></script>`);
    await build({
      build: { emptyOutDir: true, manifest: true, outDir: outputDir },
      logLevel: "silent",
      plugins: pluginTeacss({ presets: [presetStandard()] }),
      root: projectRoot,
    });

    const manifest = JSON.parse(readFileSync(join(outputDir, ".vite", "manifest.json"), "utf8"));
    const entryFile = manifest["index.html"].file as string;
    const cssFile = manifest["src/style.js"].css[0] as string;
    return {
      cssFile,
      entryCode: readFileSync(join(outputDir, entryFile), "utf8"),
      entryFile,
      files: readdirSync(join(outputDir, "assets")),
    };
  };

  const first = await runBuild("p:4");
  const second = await runBuild("p:2");

  expect(first.cssFile === second.cssFile).toEqual(false);
  expect(first.entryFile === second.entryFile).toEqual(false);
  expect(first.entryCode.includes(first.cssFile)).toEqual(true);
  expect(second.entryCode.includes(second.cssFile)).toEqual(true);
  expect(first.files.includes(first.cssFile.replace(/^assets\//, ""))).toEqual(true);
  expect(second.files.includes(second.cssFile.replace(/^assets\//, ""))).toEqual(true);
});

it("keeps production watch hashes stable when an unrelated watched file rebuilds cached modules", async () => {
  const projectRoot = configTempDir("production-watch-css-hash-");
  const sourceDir = join(projectRoot, "src");
  const outputDir = join(projectRoot, "dist");
  const mainFile = join(sourceDir, "main.jsx");
  const triggerFile = join(projectRoot, "watch-trigger.txt");
  mkdirSync(sourceDir, { recursive: true });
  writeFileSync(join(projectRoot, "index.html"), '<div id="app"></div><script type="module" src="/src/main.jsx"></script>');
  writeFileSync(mainFile, 'import "virtual:teacss.css"; document.querySelector("#app").className = "p:4";');
  writeFileSync(triggerFile, "first\n");

  const plugins = pluginTeacss({ presets: [presetStandard()] });

  let completedBuilds = 0;
  let building = true;
  let watchError: unknown;
  const result = await build({
    build: { emptyOutDir: true, manifest: true, outDir: outputDir, watch: {} },
    logLevel: "silent",
    plugins: [
      ...plugins,
      {
        name: "watch-trigger",
        buildStart() {
          this.addWatchFile(triggerFile);
        },
      },
    ],
    root: projectRoot,
  });
  const watcher = result as any;
  watcher.on("event", (event: any) => {
    if (event.code === "ERROR") watchError = event.error;
    if (event.code === "START") building = true;
    if (event.code === "END") {
      completedBuilds++;
      building = false;
    }
  });

  async function waitForBuild(version: number) {
    for (let attempt = 0; attempt < 1_500; attempt++) {
      if (watchError) throw watchError;
      if (completedBuilds >= version) return;
      await Bun.sleep(10);
    }
    throw new Error(`Timed out waiting for Vite watch build ${version}`);
  }

  async function waitForIdle() {
    for (let attempt = 0; attempt < 20; attempt++) {
      const observedBuilds = completedBuilds;
      await Bun.sleep(150);
      if (watchError) throw watchError;
      if (!building && completedBuilds === observedBuilds) return;
    }
    throw new Error("Timed out waiting for Vite watch builds to settle");
  }

  function readSnapshot() {
    const manifest = JSON.parse(readFileSync(join(outputDir, ".vite", "manifest.json"), "utf8"));
    const entry = manifest["index.html"];
    const cssFile = entry.css[0] as string;
    const entryFile = entry.file as string;
    return {
      css: readFileSync(join(outputDir, cssFile), "utf8"),
      cssFile,
      entryCode: readFileSync(join(outputDir, entryFile), "utf8"),
      entryFile,
    };
  }

  try {
    await waitForBuild(1);
    await waitForIdle();
    const initial = readSnapshot();
    expect(initial.css.includes(".p\\:4")).toEqual(true);

    const buildsBeforeTrigger = completedBuilds;
    writeFileSync(triggerFile, "second\n");
    await waitForBuild(buildsBeforeTrigger + 1);
    await waitForIdle();
    const unchanged = readSnapshot();

    expect(unchanged.css).toEqual(initial.css);
    expect(unchanged.cssFile).toEqual(initial.cssFile);
    expect(unchanged.entryCode).toEqual(initial.entryCode);
    expect(unchanged.entryFile).toEqual(initial.entryFile);
  } finally {
    await watcher.close();
  }
}, 15_000);

it("does not rewrite user JavaScript strings or unrelated emitted assets matching the replaced CSS filename", async () => {
  const projectRoot = configTempDir("production-user-css-filename-");
  const sourceDir = join(projectRoot, "src");
  const outputDir = join(projectRoot, "dist");
  const binarySource = Buffer.concat([Buffer.from([0, 255]), Buffer.from("assets/placeholder.css"), Buffer.from([128, 0])]);
  mkdirSync(sourceDir, { recursive: true });
  writeFileSync(join(projectRoot, "index.html"), '<script type="module" src="/src/main.js"></script>');
  writeFileSync(join(sourceDir, "main.js"), 'console.log("assets/placeholder.css"); import("./style.js");');
  writeFileSync(join(sourceDir, "style.js"), 'import "virtual:teacss.css"; document.body.className = "p:4";');

  await build({
    build: {
      outDir: outputDir,
      rolldownOptions: {
        output: {
          assetFileNames(asset) {
            if (asset.name?.endsWith(".css")) {
              const source = typeof asset.source === "string" ? asset.source : new TextDecoder().decode(asset.source);
              return source.includes("teacss-placeholder") ? "assets/placeholder.css" : "assets/final.css";
            }
            return "assets/[name].[ext]";
          },
        },
      },
    },
    logLevel: "silent",
    plugins: [
      ...pluginTeacss({ presets: [presetStandard()] }),
      {
        name: "emit-binary-css-reference",
        buildStart() {
          this.emitFile({ fileName: "assets/reference.bin", source: binarySource, type: "asset" });
          this.emitFile({
            fileName: "extra.html",
            source: '<link rel="stylesheet" href="https://cdn.example/assets/placeholder.css">',
            type: "asset",
          });
        },
      },
    ],
    root: projectRoot,
  });

  const assetFiles = readdirSync(join(outputDir, "assets"));
  const jsFile = assetFiles.find((file) => file.endsWith(".js") && readFileSync(join(outputDir, "assets", file), "utf8").includes("__vite__mapDeps"));
  expect(jsFile === undefined).toEqual(false);
  const javascript = readFileSync(join(outputDir, "assets", jsFile!), "utf8");

  // Vite's real preload helper is rewritten; the user string literal is not.
  expect(javascript.includes("assets/placeholder.css")).toEqual(true);
  expect(javascript.includes("assets/final.css")).toEqual(true);
  expect(assetFiles.includes("final.css")).toEqual(true);
  expect(assetFiles.includes("placeholder.css")).toEqual(false);
  // Unrelated emitted assets that merely contain the replaced filename stay byte-identical.
  expect(readFileSync(join(outputDir, "assets", "reference.bin"))).toEqual(binarySource);
  expect(readFileSync(join(outputDir, "extra.html"), "utf8")).toEqual('<link rel="stylesheet" href="https://cdn.example/assets/placeholder.css">');
});

it("does not mistake a user __vite__mapDeps object or a helper-shaped string for Vite's preload helper", async () => {
  const projectRoot = configTempDir("production-user-map-deps-");
  const sourceDir = join(projectRoot, "src");
  const outputDir = join(projectRoot, "dist");
  mkdirSync(sourceDir, { recursive: true });
  writeFileSync(join(projectRoot, "index.html"), '<script type="module" src="/src/main.js"></script>');
  writeFileSync(
    join(sourceDir, "main.js"),
    'function probe(){const __vite__mapDeps={};__vite__mapDeps.f=["assets/placeholder.css"];return __vite__mapDeps}console.log(probe());console.log(`const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/placeholder.css"])))=>i.map(i=>d[i]);`);import "virtual:teacss.css";document.body.className="p:4";',
  );

  await build({
    build: {
      minify: false,
      outDir: outputDir,
      rolldownOptions: {
        output: {
          assetFileNames(asset) {
            if (asset.name?.endsWith(".css")) {
              const source = typeof asset.source === "string" ? asset.source : new TextDecoder().decode(asset.source);
              return source.includes("teacss-placeholder") ? "assets/placeholder.css" : "assets/final.css";
            }
            return "assets/[name].[ext]";
          },
        },
      },
    },
    logLevel: "silent",
    plugins: pluginTeacss({ presets: [presetStandard()] }),
    root: projectRoot,
  });

  const assetFiles = readdirSync(join(outputDir, "assets"));
  const jsFile = assetFiles.find((file) => file.endsWith(".js"));
  expect(jsFile === undefined).toEqual(false);
  const javascript = readFileSync(join(outputDir, "assets", jsFile!), "utf8");

  expect(javascript.includes('["assets/placeholder.css"]')).toEqual(true);
  expect(javascript.includes('["assets/final.css"]')).toEqual(false);
  expect(assetFiles.includes("final.css")).toEqual(true);
  expect(assetFiles.includes("placeholder.css")).toEqual(false);
});

it("uses build.cssTarget when Lightning CSS finalizes generated utilities", async () => {
  const projectRoot = configTempDir("production-css-target-");
  const sourceDir = join(projectRoot, "src");
  const outputDir = join(projectRoot, "dist");
  mkdirSync(sourceDir, { recursive: true });
  writeFileSync(join(projectRoot, "index.html"), '<script type="module" src="/src/main.jsx"></script>');
  writeFileSync(join(sourceDir, "main.jsx"), 'import "virtual:teacss.css"; document.body.className = "legacy:color";');

  await build({
    build: { cssTarget: "chrome80", outDir: outputDir },
    logLevel: "silent",
    plugins: pluginTeacss({
      rules: [["legacy:color", { color: "oklab(50% .1 .1)" }]],
    }),
    root: projectRoot,
  });

  const cssFile = readdirSync(join(outputDir, "assets")).find((file) => file.endsWith(".css"));
  expect(cssFile === undefined).toEqual(false);
  const css = readFileSync(join(outputDir, "assets", cssFile!), "utf8");
  expect(css.includes("#a14203")).toEqual(true);
  expect(css.includes("oklab")).toEqual(false);
});

it("runs generated CSS through an explicitly configured Vite CSS pipeline", async () => {
  const projectRoot = configTempDir("custom-css-pipeline-");
  const sourceDir = join(projectRoot, "src");
  const outputDir = join(projectRoot, "dist");
  mkdirSync(sourceDir, { recursive: true });
  writeFileSync(join(projectRoot, "index.html"), '<script type="module" src="/src/main.jsx"></script>');
  writeFileSync(join(sourceDir, "main.jsx"), 'import "virtual:teacss.css"; document.body.className = "test:brand";');

  await build({
    build: { cssMinify: false, outDir: outputDir },
    css: {
      postcss: {
        plugins: [
          {
            postcssPlugin: "teacss-generated-css-pipeline-test",
            Declaration(declaration) {
              if (declaration.prop === "color" && declaration.value === "red") declaration.value = "blue";
            },
          },
        ],
      },
      transformer: "postcss",
    },
    logLevel: "silent",
    plugins: pluginTeacss({
      lightningcss: false,
      rules: [["test:brand", { color: "red" }]],
    }),
    root: projectRoot,
  });

  const cssFile = readdirSync(join(outputDir, "assets")).find((file) => file.endsWith(".css"));
  expect(cssFile === undefined).toEqual(false);
  const css = readFileSync(join(outputDir, "assets", cssFile!), "utf8");
  expect(css.includes(".test\\:brand")).toEqual(true);
  expect(css.includes("color: blue") || css.includes("color:blue")).toEqual(true);
  expect(css.includes("color: red") || css.includes("color:red")).toEqual(false);
});

it("supports manifest output, a single CSS bundle, and fixed asset names", async () => {
  const projectRoot = configTempDir("single-fixed-css-output-");
  const sourceDir = join(projectRoot, "src");
  const outputDir = join(projectRoot, "dist");
  mkdirSync(sourceDir, { recursive: true });
  writeFileSync(join(projectRoot, "index.html"), '<script type="module" src="/src/main.jsx"></script>');
  writeFileSync(join(sourceDir, "main.jsx"), 'import "virtual:teacss.css"; document.body.className = "p:4";');

  await build({
    build: {
      cssCodeSplit: false,
      manifest: true,
      outDir: outputDir,
      rolldownOptions: {
        output: {
          assetFileNames: "assets/[name].[ext]",
        },
      },
    },
    logLevel: "silent",
    plugins: pluginTeacss({ presets: [presetStandard()] }),
    root: projectRoot,
  });

  const cssFiles = readdirSync(join(outputDir, "assets")).filter((file) => file.endsWith(".css"));
  expect(cssFiles.length).toEqual(1);
  const cssFile = `assets/${cssFiles[0]}`;
  const css = readFileSync(join(outputDir, cssFile), "utf8");
  const html = readFileSync(join(outputDir, "index.html"), "utf8");
  const manifest = readFileSync(join(outputDir, ".vite", "manifest.json"), "utf8");

  expect(css.includes(".p\\:4")).toEqual(true);
  expect(css.includes("teacss-placeholder")).toEqual(false);
  expect(html.includes(cssFile)).toEqual(true);
  expect(manifest.includes(cssFile)).toEqual(true);
});

it("skips stylesheet generation when no CSS asset contains the build placeholder", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();

  await main.configResolved({ css: { transformer: "postcss" }, command: "build", root });
  await main.transform('<div class="p:4"></div>', join(root, "no-placeholder.html"));
  const generate = spyOn(ctx.generator, "generate");
  const bundle: Record<string, any> = {
    "app.css": { type: "asset", fileName: "app.css", source: ".app{display:block}" },
    "app.js": { type: "chunk", fileName: "app.js", code: "export {}" },
  };

  await main.generateBundle.call(fontAssetContext(), {}, bundle);

  expect(bundle["app.css"].source).toEqual(".app{display:block}");
  expect(generate.mock.calls.length).toEqual(0);
  generate.mockRestore();
});

it("invalidates generated CSS snapshots when the build context changes", async () => {
  const plugins = pluginTeacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;
  const ctx = (plugins[1] as any).api.getContext();
  const id = join(root, "build-snapshot.html");

  await main.configResolved({ css: { transformer: "postcss" }, command: "build", root });
  const resolved = await main.resolveId("virtual:teacss.css");
  const placeholder = await main.load(resolved);
  await main.transform('<div class="p:4"></div>', id);

  const firstBundle: Record<string, any> = {
    "first.css": { type: "asset", fileName: "first.css", source: placeholder },
  };
  await main.generateBundle.call(fontAssetContext(), {}, firstBundle);
  expect(firstBundle["first.css"].source.includes(".p\\:4")).toEqual(true);

  await ctx.extract('<div class="p:2"></div>', id);
  const secondBundle: Record<string, any> = {
    "second.css": { type: "asset", fileName: "second.css", source: placeholder },
  };
  await main.generateBundle.call(fontAssetContext(), {}, secondBundle);
  expect(secondBundle["second.css"].source.includes(".p\\:2")).toEqual(true);
  expect(secondBundle["second.css"].source.includes(".p\\:4")).toEqual(false);
});

it.each(["serve", "build"])("keeps retained declaration members out of %s host config watches after a same-intent failure", async (command) => {
  const logs = captureLogs();
  const local = configTempDir("retained-member-host-");
  const external = configTempDir("retained-member-source-");
  const source = join(external, "defs.css");
  const entry = join(local, "index.css");
  writeFileSync(source, '@shortcut probe "probe:rule"; @safelist "probe";');
  writeFileSync(join(local, "preset.mjs"), `import { existsSync } from 'node:fs'; export default () => { if(!existsSync(${JSON.stringify(source)})) throw new Error('waiting for source'); return {name:'fixture',rules:[['probe:rule',{width:'101px'}]]}; };`);
  writeFileSync(entry, `@presets "./preset.mjs"; @source "${external}/**/*.css"; @teacss;`);
  const plugins = pluginTeacss(entry);
  const main = plugins[0] as any;
  const watched: string[] = [];
  const host = {
    addWatchFile(file: string) {
      watched.push(file);
    },
  };
  try {
    await main.configResolved({ css: { transformer: "postcss" }, command, root: local });
    await main.buildStart.call(host);
    expect(watched).not.toContain(source);
    rmSync(source);
    watched.length = 0;
    await main.watchChange.call(host, entry, { event: "update" });
    expect(watched).toContain(entry);
    expect(watched).not.toContain(source);
    expect(watched).not.toContain(external);
    const ctx = (plugins[1] as any).api.getContext();
    expect((await ctx.generator.generate(new Set())).css).toContain("101px");
    logs.check("waiting for source");
  } finally {
    await main.closeBundle();
  }
});
