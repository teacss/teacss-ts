import { join, resolve } from "node:path";
import process from "node:process";
import { entryDiscoveryFiles } from "@teacss/config";
import type { TeacssPluginContext, UserConfigDefaults } from "@teacss/core";
import { CSS_PLACEHOLDER } from "@teacss/core";
import { applyTransformerPipeline, createContext, getModuleOutput } from "@teacss/runtime";
import { type LightningCSSOptions, normalizePath, type Plugin, type ViteDevServer, type UserConfig as ViteUserConfig } from "vite";
import { createLazyDirectivesTransformer } from "./lazy-directives";
import type { TeacssVitePluginConfig } from "./types";

export * from "./types";

export function defineConfig<Theme extends object>(config: TeacssVitePluginConfig<Theme>) {
  return config;
}

/** The ids users may import to inject the generated stylesheet. */
const ENTRY_IDS = new Set(["virtual:teacss.css", "teacss.css"]);

/** A build-time marker the generated CSS replaces in `generateBundle`. */
const BUILD_PLACEHOLDER = `/*! ${CSS_PLACEHOLDER} */`;

/** Collapse the initial module crawl and bursty source transforms into one CSS update. */
const ENTRY_INVALIDATION_DEBOUNCE_MS = 20;

/** Sent by the transformed virtual stylesheet after its HMR context exists. */
const ENTRY_READY_EVENT = "teacss:css-ready";

export interface TeacssVitePluginAPI {
  getContext: () => TeacssPluginContext<TeacssVitePluginConfig>;
  getMode: () => "global";
}

export function pluginTeacss<Theme extends object>(configOrPath?: TeacssVitePluginConfig<Theme> | string, defaults: UserConfigDefaults = {}): Plugin[] {
  // Pull Vite-only options off the config so they never reach the engine. When
  // no engine options remain, preserve CSS-entry discovery just like an omitted
  // config does.
  let lightningcss: boolean | LightningCSSOptions | undefined;
  let engineConfig: TeacssVitePluginConfig<Theme> | string | undefined = configOrPath;
  if (configOrPath && typeof configOrPath === "object") {
    lightningcss = configOrPath.lightningcss;
    const engineOnlyConfig = { ...configOrPath };
    delete engineOnlyConfig.lightningcss;
    delete engineOnlyConfig.mode;
    engineConfig = Object.keys(engineOnlyConfig).length ? engineOnlyConfig : undefined;
  }

  const ctx = createContext<TeacssVitePluginConfig>(engineConfig as any, {
    envMode: process.env.NODE_ENV === "development" ? "dev" : "build",
    ...defaults,
    // Register the directives transformer so `@apply` (+ `@screen`/`theme()`/
    // `icon()`) is inlined in `.css` files. The transformer's idFilter gates it
    // to CSS and it fast-bails when none are present; build-only, never the LSP.
    transformers: [...(defaults.transformers ?? []), createLazyDirectivesTransformer()],
  });

  let resolvedEntry = "/__tea.css";
  let isDev = false;
  let server: ViteDevServer | undefined;
  let disposeInvalidation: (() => void) | undefined;
  let entryClientReady = false;
  let removeEntryReadyListener: (() => void) | undefined;
  let removeServerCloseListener: (() => void) | undefined;
  // The runtime config list retains recovery candidates from the latest load.
  // Replace this snapshot after every reload so obsolete graph nodes cannot
  // keep triggering unrelated replays.
  let configSources = new Set<string>();
  const latestTransforms = new Map<string, object>();
  const moduleSources = new Map<string, string>();
  const moduleOutputs = new Map<string, string>();
  const pendingTransforms = new Set<Promise<void>>();
  let entryInvalidationTimer: ReturnType<typeof setTimeout> | undefined;
  let entryInvalidationTask: Promise<void> | undefined;
  let entryInvalidationVersion = 0;
  // Cache invalidation and browser HMR settle independently: middleware-only
  // consumers never report readiness, while a ready client still needs reload.
  let processedEntryInvalidationVersion = 0;
  let reloadedEntryInvalidationVersion = 0;
  let configReplay: Promise<void> | undefined;
  let generatedCss:
    | {
        config: object;
        promise: Promise<string>;
        tokens: string[];
      }
    | undefined;

  function clearGeneratedCss() {
    generatedCss = undefined;
  }

  function recordConfigSources(root = ctx.root) {
    const activeSources = ctx.getConfigFileList().map(normalizePath);
    const nextSources = new Set(activeSources);
    if (typeof engineConfig === "object") {
      configSources = nextSources;
      return;
    }

    const target = normalizePath(typeof engineConfig === "string" ? resolve(root, engineConfig) : root);
    // A string that resolves directly to the active source is an explicit entry
    // file. Otherwise it is a discovery root whose topology can change.
    if (!activeSources.includes(target)) {
      for (const file of entryDiscoveryFiles) nextSources.add(normalizePath(join(target, file)));
    }
    configSources = nextSources;
  }

  async function resolveEntryId() {
    const { prefix } = await ctx.getVMPRegexes();
    resolvedEntry = `/${prefix}.css`;
    return resolvedEntry;
  }

  async function generate() {
    await ctx.flushTasks();
    const cached = generatedCss;
    if (cached && cached.config === ctx.generator.config && cached.tokens.length === ctx.tokens.size) {
      let index = 0;
      let unchanged = true;
      for (const token of ctx.tokens) {
        if (cached.tokens[index++] !== token) {
          unchanged = false;
          break;
        }
      }
      if (unchanged) return await cached.promise;
    }

    const tokens = [...ctx.tokens];
    const snapshot = {
      config: ctx.generator.config,
      promise: ctx.generator.generate(tokens, { minify: false }).then(({ css }) => css),
      tokens,
    };
    generatedCss = snapshot;
    try {
      return await snapshot.promise;
    } catch (error) {
      if (generatedCss === snapshot) generatedCss = undefined;
      throw error;
    }
  }

  function scheduleEntryInvalidation() {
    if (!server) return;
    const activeServer = server;
    if (entryInvalidationTimer) clearTimeout(entryInvalidationTimer);
    entryInvalidationTimer = setTimeout(() => {
      entryInvalidationTimer = undefined;
      const previous = entryInvalidationTask;
      const task = (async () => {
        if (previous) await previous.catch(() => {});
        const settledVersion = entryClientReady ? reloadedEntryInvalidationVersion : processedEntryInvalidationVersion;
        if (server !== activeServer || settledVersion >= entryInvalidationVersion) return;
        await waitForTransforms();
        await activeServer.waitForRequestsIdle?.();
        const processedVersion = entryClientReady ? reloadedEntryInvalidationVersion : processedEntryInvalidationVersion;
        if (server !== activeServer || processedVersion >= entryInvalidationVersion) return;
        const version = entryInvalidationVersion;
        const mod = activeServer.moduleGraph.getModuleById(resolvedEntry);
        // No loaded client currently consumes the virtual entry. Treat this
        // version as settled: a later request loads fresh CSS directly, while
        // a later source invalidation advances the version and retries.
        if (!mod) {
          processedEntryInvalidationVersion = version;
          if (entryClientReady) reloadedEntryInvalidationVersion = version;
          return;
        }
        if (entryClientReady) {
          await activeServer.reloadModule(mod);
          reloadedEntryInvalidationVersion = version;
          processedEntryInvalidationVersion = version;
        } else {
          // Keep transformRequest consumers fresh without broadcasting HMR to a
          // client whose virtual stylesheet context is not ready (or absent).
          activeServer.moduleGraph.invalidateModule(mod);
          processedEntryInvalidationVersion = version;
        }
      })();
      entryInvalidationTask = task;
      task.then(
        () => {
          if (entryInvalidationTask !== task) return;
          entryInvalidationTask = undefined;
          const settledVersion = entryClientReady ? reloadedEntryInvalidationVersion : processedEntryInvalidationVersion;
          if (server === activeServer && settledVersion < entryInvalidationVersion) scheduleEntryInvalidation();
        },
        (error) => {
          if (entryInvalidationTask === task) entryInvalidationTask = undefined;
          activeServer.config.logger.error("TeaCSS failed to invalidate its virtual stylesheet", { error });
        },
      );
    }, ENTRY_INVALIDATION_DEBOUNCE_MS);
  }

  function invalidateEntry() {
    clearGeneratedCss();
    if (!server) return;
    entryInvalidationVersion++;
    scheduleEntryInvalidation();
  }

  function invalidateChangedModules(ids: string[]) {
    if (!server) return;
    let invalidated = false;
    for (const id of ids) {
      const mod = server.moduleGraph.getModuleById(id);
      if (!mod) continue;
      server.moduleGraph.invalidateModule(mod);
      invalidated = true;
    }
    if (invalidated) server.ws.send({ type: "full-reload" });
  }

  function disposeServerBindings() {
    if (entryInvalidationTimer) clearTimeout(entryInvalidationTimer);
    entryInvalidationTimer = undefined;
    entryClientReady = false;
    removeEntryReadyListener?.();
    removeEntryReadyListener = undefined;
    removeServerCloseListener?.();
    removeServerCloseListener = undefined;
    server = undefined;
    entryInvalidationTask = undefined;
  }

  function ensureInvalidationBinding() {
    disposeInvalidation ??= ctx.onInvalidate(invalidateEntry);
  }

  function disposeBindings() {
    clearGeneratedCss();
    disposeServerBindings();
    disposeInvalidation?.();
    disposeInvalidation = undefined;
  }

  async function transformModule(code: string, id: string) {
    const request = {};
    latestTransforms.set(id, request);
    moduleSources.set(id, code);
    try {
      const transformed = await applyTransformerPipeline(ctx, code, id);
      if (latestTransforms.get(id) !== request) return transformed ?? null;
      if (transformed) moduleOutputs.set(id, transformed.code);
      else moduleOutputs.delete(id);
      if (ctx.filter(code, id)) {
        await ctx.extract(transformed?.code ?? code, id);
      } else {
        if (ctx.modules.has(id)) await ctx.extract("", id);
      }
      clearGeneratedCss();
      return transformed ?? null;
    } finally {
      if (latestTransforms.get(id) === request) latestTransforms.delete(id);
    }
  }

  async function trackTransform(code: string, id: string) {
    if (configReplay) await configReplay;
    const task = transformModule(code, id);
    const settled = task.then(
      () => {},
      () => {},
    );
    pendingTransforms.add(settled);
    try {
      return await task;
    } finally {
      pendingTransforms.delete(settled);
    }
  }

  async function waitForTransforms() {
    while (pendingTransforms.size) await Promise.all(pendingTransforms);
  }

  async function replayModules() {
    const sources = Array.from(moduleSources);
    const previousOutputs = new Map(sources.map(([id, code]) => [id, moduleOutputs.get(id) ?? code]));
    try {
      await ctx.reloadConfig();
    } finally {
      recordConfigSources(ctx.root);
    }
    await resolveEntryId();
    const changedModules: string[] = [];
    for (const [id, code] of sources) {
      const output = getModuleOutput(ctx, id) ?? code;
      if (output === code) moduleOutputs.delete(id);
      else moduleOutputs.set(id, output);
      if (output !== previousOutputs.get(id)) changedModules.push(id);
    }
    invalidateChangedModules(changedModules);
  }

  async function scheduleConfigReplay() {
    const previous = configReplay;
    const replay = (async () => {
      if (previous) await previous.catch(() => {});
      await waitForTransforms();
      await replayModules();
    })();
    configReplay = replay;
    try {
      await replay;
    } finally {
      if (configReplay === replay) configReplay = undefined;
    }
  }

  const main: Plugin = {
    name: "teacss",
    enforce: "pre",

    // Default-on: route Vite's CSS pipeline through lightningcss (transform +
    // minify) in place of PostCSS + esbuild. Disable with `lightningcss: false`.
    // Only set fields the user left unset, so an explicit `css.transformer` /
    // `build.cssMinify` is never overridden.
    config(userConfig) {
      if (lightningcss === false) return;
      const options = typeof lightningcss === "object" ? lightningcss : undefined;
      const patch: ViteUserConfig = {};
      if (userConfig.css?.transformer === undefined) {
        patch.css = { transformer: "lightningcss", ...(options ? { lightningcss: options } : {}) };
      }
      if (userConfig.build?.cssMinify === undefined) {
        patch.build = { cssMinify: "lightningcss" };
      }
      return patch;
    },

    async configResolved(config) {
      isDev = config.command === "serve";
      await ctx.updateRoot(config.root);
      recordConfigSources(config.root);
      await resolveEntryId();
      ensureInvalidationBinding();
    },

    buildStart() {
      ensureInvalidationBinding();
      recordConfigSources();
      for (const file of configSources) this.addWatchFile(file);
    },

    configureServer(_server) {
      disposeServerBindings();
      server = _server;
      // Regenerate the virtual stylesheet when the config reloads.
      ensureInvalidationBinding();
      const entryReady = () => {
        if (server !== _server) return;
        entryClientReady = true;
        if (reloadedEntryInvalidationVersion < entryInvalidationVersion) scheduleEntryInvalidation();
      };
      _server.hot?.on(ENTRY_READY_EVENT, entryReady);
      removeEntryReadyListener = () => _server.hot?.off(ENTRY_READY_EVENT, entryReady);
      if (_server.httpServer) {
        const close = () => {
          if (server === _server) disposeBindings();
        };
        _server.httpServer.once("close", close);
        removeServerCloseListener = () => _server.httpServer?.off("close", close);
      }
    },

    closeBundle() {
      disposeBindings();
    },

    transformIndexHtml: {
      order: "pre",
      async handler(html, { filename }) {
        if (ctx.filter(html, filename)) await ctx.extract(html, filename);
        else if (ctx.modules.has(filename)) await ctx.extract("", filename);
        invalidateEntry();
      },
    },

    async resolveId(id) {
      if (ENTRY_IDS.has(id) || ENTRY_IDS.has(id.replace(/^\//, ""))) return resolvedEntry;
      if (id.startsWith(`${resolvedEntry}?`)) return resolvedEntry;
      return null;
    },

    async load(id) {
      if (id !== resolvedEntry) return null;
      // Dev serves the freshly generated CSS; build emits a marker that
      // `generateBundle` rewrites once every module has been scanned.
      return isDev ? await generate() : BUILD_PLACEHOLDER;
    },

    async transform(code, id) {
      if (id === resolvedEntry) return null;
      // Run the source transformers in enforce order so `pre` transformers
      // (e.g. `transformerCompileClass`, which rewrites `:css: …` before
      // extraction) and `default` ones (e.g. `@apply` in `.css`) both fire. Each
      // phase threads its output forward; a given file is normally changed by at
      // most one phase, so the last phase's sourcemap maps back to the original.
      return await trackTransform(code, id);
    },

    async watchChange(id, change) {
      let changed = false;
      const configChanged = configSources.has(normalizePath(id));

      if (configChanged) {
        try {
          await scheduleConfigReplay();
        } finally {
          for (const file of configSources) this.addWatchFile(file);
        }
        changed = true;
      } else if (configReplay) await configReplay;

      if (change.event === "delete") {
        const deletedModuleIds = new Set([id]);
        for (const moduleId of [...ctx.modules.keys(), ...latestTransforms.keys(), ...moduleSources.keys()]) {
          if (moduleId === id || moduleId.startsWith(`${id}?`)) deletedModuleIds.add(moduleId);
        }
        for (const moduleId of deletedModuleIds) {
          latestTransforms.delete(moduleId);
          moduleSources.delete(moduleId);
          moduleOutputs.delete(moduleId);
        }
        await Promise.all(Array.from(deletedModuleIds, (moduleId) => ctx.extract("", moduleId)));
        changed = true;
      }

      if (changed) invalidateEntry();
    },

    // Build: replace the marker in any emitted CSS asset with the final CSS.
    async generateBundle(_options, bundle) {
      if (isDev) return;
      const css = await generate();
      for (const file of Object.values(bundle)) {
        if (file.type !== "asset" || !file.fileName.endsWith(".css")) continue;
        const source = typeof file.source === "string" ? file.source : new TextDecoder().decode(file.source);
        if (source.includes(BUILD_PLACEHOLDER)) file.source = source.replaceAll(BUILD_PLACEHOLDER, css);
      }
    },
  };

  const api: Plugin = {
    name: "teacss:api",
    enforce: "post",
    api: {
      getContext: () => ctx,
      getMode: () => "global",
    } satisfies TeacssVitePluginAPI,
    transform(code, id) {
      if (!isDev || id !== resolvedEntry || !code.includes("import.meta.hot")) return null;
      return `${code}\nimport.meta.hot.send(${JSON.stringify(ENTRY_READY_EVENT)});`;
    },
  };

  return [main, api];
}
