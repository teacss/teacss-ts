import { AsyncLocalStorage } from "node:async_hooks";
import { existsSync, type Stats, watch as watchFileSystem } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, resolve } from "node:path";
import process from "node:process";
import { entryDiscoveryFiles } from "@teacss/config";
import { createSourceDeclarationCheck, planSourceWatches, probeSourceDeclarations, type SourceDeclarationProbe, SourceWatchRegistry, type SourceWatchTarget, scanSourceFiles, sourceDeclarationStateOf, sourceDeclarationWatchTargets, sourceWatchTargets } from "@teacss/config/internal/source-scan";
import type { UserConfig, UserConfigDefaults } from "@teacss/core";
import transformerDirectives from "@teacss/directives";
import { applyTransformerPipeline, createContext, defaultFilesystemGlobs } from "@teacss/runtime";
import { type BundledAsset, bundledAssetName, rewriteBundledAssets } from "@teacss/runtime/internal/bundled-assets";
import { enableNodeCompileCache } from "@teacss/runtime/internal/compile-cache";
import { DEFAULT_SOURCE_IGNORE, generateSources } from "@teacss/runtime/source-generation";
import type { BuildConfig, BuildOutput, BunPlugin } from "bun";
import { buildConfigForWatch } from "./watch-runtime";

enableNodeCompileCache();

/** Ids that resolve to the generated TeaCSS utility stylesheet. */
const ENTRY_RE = /^(?:virtual:)?teacss\.css$/;
const CSS_RE = /\.css$/;
const NAMESPACE = "teacss";

function sourceScan(filesystem: string[] | undefined): { globs: string[]; ignore: string[] } {
  return filesystem === undefined ? { globs: defaultFilesystemGlobs, ignore: DEFAULT_SOURCE_IGNORE } : { globs: filesystem, ignore: [] };
}

/**
 * Bun plugin for TeaCSS. Use it with `Bun.build` (or a `bunfig.toml` preload):
 *
 * ```ts
 * import { pluginTeacss } from "@teacss/bun";
 * await Bun.build({ entrypoints: ["./src/index.ts"], plugins: [pluginTeacss()] });
 * ```
 *
 * - `import "virtual:teacss.css"` (or `"teacss.css"`) resolves to the generated
 *   utilities — scanned from the project's content (the CSS entry's `@source`,
 *   else the default globs).
 * - every `.css` gets `@apply` / `@screen` / `theme()` / `icon()` inlined (the
 *   directive transformer fast-bails when none are present).
 *
 * Configuration comes from the CSS entry (`index.css` with `@presets` / `@source`
 * / `@custom`) or an inline `UserConfig` — there is no `teacss.config.*` file.
 * Like `@teacss/rsbuild`, this path does not run source transformers (so the
 * `:css:` compile-class transform is not applied here).
 */
/** `{ engine }` alone picks the engine for the discovered config rather than replacing it. */
function splitEngineOption(configOrPath: UserConfig<object> | string | undefined, defaults: UserConfigDefaults): [UserConfig<object> | string | undefined, UserConfigDefaults] {
  if (!configOrPath || typeof configOrPath !== "object") return [configOrPath, defaults];
  const keys = Object.keys(configOrPath);
  if (keys.length !== 1 || keys[0] !== "engine" || configOrPath.engine === undefined) return [configOrPath, defaults];
  return [undefined, defaults.engine === "ts" ? defaults : { ...defaults, engine: configOrPath.engine }];
}

export function pluginTeacss(configOrPathOption?: UserConfig<object> | string, defaultsOption: UserConfigDefaults = {}): BunPlugin {
  const [configOrPath, defaults] = splitEngineOption(configOrPathOption, defaultsOption);
  return {
    name: "teacss",
    async setup(build) {
      const ctx = createContext<UserConfig<object>>(configOrPath, {
        ...defaults,
        // Inline `@apply` (+ `@screen` / `theme()` / `icon()`) in `.css` files.
        transformers: [...(defaults.transformers ?? []), transformerDirectives()],
      });
      const root = build.config.root ?? process.cwd();
      await ctx.updateRoot(root);
      const pendingLoads = new Set<Promise<unknown>>();
      const transformedModules = new Set<string>();
      let initialBuild = true;
      const fonts = new Map<string, BundledAsset>();
      async function externalizeFonts(css: string): Promise<string> {
        if (!build.config.outdir) return css;
        return (
          await rewriteBundledAssets(css, (asset) => {
            fonts.set(asset.digest, asset);
            return `./teacss-fonts/${bundledAssetName(asset)}`;
          })
        ).toString();
      }
      if (build.config.outdir) {
        build.onResolve({ filter: /^\.\/teacss-fonts\/teacss-[a-f0-9]{64}\.woff2$/ }, (args) => {
          const name = args.path.slice("./teacss-fonts/".length);
          if ([...fonts.values()].some((asset) => bundledAssetName(asset) === name)) return { path: args.path, external: true };
        });
        // Bun inlines CSS font imports, including file-loader results. Keep
        // its native hashes and references by externalizing before compilation.
        build.onEnd(async (result) => {
          if (!result.success) return;
          for (const output of result.outputs) {
            if (!output.path.endsWith(".css")) continue;
            const css = await output.text();
            const directory = join(dirname(output.path), "teacss-fonts");
            for (const asset of fonts.values()) {
              const name = bundledAssetName(asset);
              if (!css.includes(`teacss-fonts/${name}`)) continue;
              await mkdir(directory, { recursive: true });
              await writeFile(join(directory, name), asset.bytes);
            }
          }
        });
      }

      function scanRoot(): string {
        const entry = ctx.getConfigFileList()[0];
        return entry ? dirname(entry) : root;
      }

      async function trackLoad<T>(load: () => Promise<T>): Promise<T> {
        const pending = load();
        pendingLoads.add(pending);
        try {
          return await pending;
        } finally {
          pendingLoads.delete(pending);
        }
      }

      build.onStart(async () => {
        if (initialBuild) {
          initialBuild = false;
          return;
        }

        await Promise.allSettled(pendingLoads);
        fonts.clear();
        for (const id of transformedModules) await ctx.extract("", id);
        transformedModules.clear();
        await ctx.reloadConfig();
      });

      // `virtual:teacss.css` / `teacss.css` → generated utilities.
      build.onResolve({ filter: ENTRY_RE }, () => ({ path: "teacss.css", namespace: NAMESPACE }));
      build.onLoad({ filter: /.*/, namespace: NAMESPACE }, () =>
        trackLoad(async () => {
          const config = await ctx.getConfig();
          const { globs, ignore } = sourceScan(config.content?.filesystem);
          const files = await scanSourceFiles(globs, { cwd: scanRoot(), ignore, expandDirectories: true });
          const { css } = await generateSources(ctx.generator, files, undefined, { minify: false });
          return { contents: await externalizeFonts(css), loader: "css" as const };
        }),
      );

      // Every `.css` → inline the authoring directives.
      build.onLoad({ filter: CSS_RE }, (args) =>
        trackLoad(async () => {
          const code = await readFile(args.path, "utf8");
          transformedModules.add(args.path);
          const transformed = await applyTransformerPipeline(ctx, code, args.path);
          return { contents: await externalizeFonts(transformed?.code ?? code), loader: "css" as const };
        }),
      );
    },
  };
}

export interface WatchTeacssBuildOptions {
  /** CSS entry file, discovery root, or inline configuration. */
  configOrPath?: UserConfig<object> | string;
  /** Defaults merged below the resolved TeaCSS configuration. */
  defaults?: UserConfigDefaults;
  /** Filesystem event coalescing delay. @default 50 */
  debounce?: number;
  onBuild?: (result: BuildOutput) => void | Promise<void>;
  onError?: (error: unknown) => void | Promise<void>;
}

export interface TeacssBuildWatchSession {
  /** Latest background rebuild error, cleared by the next successful build. */
  readonly error: unknown | undefined;
  /** Latest successful build result, or undefined until the first success. */
  readonly result: BuildOutput | undefined;
  /** Number of successful builds. */
  readonly version: number;
  /** Stop this session without affecting other watch sessions. */
  dispose(): Promise<void>;
}

function fileSignature(stats: Stats): string {
  return `${stats.mtimeMs}:${stats.ctimeMs}:${stats.size}:${stats.ino}`;
}

/**
 * Rebuild with Bun when either Bun's module graph or TeaCSS's graph-external
 * config and `@source` inputs change. Bun 1.3's plugin API has no dependency
 * registration or invalidation hook, so watch ownership lives in this helper.
 */
export async function watchTeacssBuild(buildConfig: BuildConfig, options: WatchTeacssBuildOptions = {}): Promise<TeacssBuildWatchSession> {
  const root = resolve(buildConfig.root ?? process.cwd());
  const entrypoints = buildConfig.entrypoints.map((entrypoint) => (isAbsolute(entrypoint) ? entrypoint : resolve(root, entrypoint)));
  const { debounce = 50, onBuild, onError } = options;
  const [configOrPath, defaults] = splitEngineOption(options.configOrPath, options.defaults ?? {});
  const ctx = createContext<UserConfig<object>>(configOrPath, defaults);

  let buildInputs = new Set<string>();
  let rootInitialized = false;
  let disposed = false;
  let disposal: Promise<void> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let queued = false;
  let running: Promise<void> | undefined;
  let watchEventsReady = false;
  let startupChange = false;
  let changeVersion = 0;
  let forceBuild = false;
  let inputSignature = "";
  let stabilizationInputs = new Set<string>();
  let latestError: unknown;
  let latestResult: BuildOutput | undefined;
  let version = 0;
  const pendingCallbacks = new Set<Promise<void>>();
  const callbackScopes = new AsyncLocalStorage<{ active: boolean }>();

  function scanRoot(): string {
    const entry = ctx.getConfigFileList()[0];
    return entry ? dirname(entry) : root;
  }

  async function sourceFiles(): Promise<string[]> {
    const { globs, ignore } = sourceScan(ctx.generator.config.content?.filesystem);
    return await scanSourceFiles(globs, { cwd: scanRoot(), ignore, expandDirectories: true });
  }

  function configForBuild(config: UserConfig<object>): UserConfig<object> {
    const filesystem = config.content?.filesystem;
    if (!filesystem) return config;
    const base = scanRoot();
    return {
      ...config,
      content: {
        ...config.content,
        filesystem: filesystem.map((pattern) => (pattern.startsWith("!") ? `!${resolve(base, pattern.slice(1))}` : resolve(base, pattern))),
      },
    };
  }

  function invokeCallback<Value>(name: "build" | "error", callback: ((value: Value) => void | Promise<void>) | undefined, value: Value): Promise<void> {
    if (!callback) return Promise.resolve();
    const scope = { active: true };
    let pending: Promise<void>;
    pending = callbackScopes.run(scope, () =>
      Promise.resolve()
        .then(() => callback(value))
        .catch((callbackError) => console.error(`[@teacss/bun] watch ${name} callback failed:`, callbackError))
        .finally(() => {
          scope.active = false;
          pendingCallbacks.delete(pending);
        }),
    );
    pendingCallbacks.add(pending);
    return pending;
  }

  async function drainCallbacks(): Promise<void> {
    while (pendingCallbacks.size > 0) await Promise.all(pendingCallbacks);
  }

  function reportError(error: unknown): Promise<void> {
    if (disposed) return Promise.resolve();
    latestError = error;
    return invokeCallback("error", onError, error);
  }

  function topologyTargets(files: readonly string[], inputs: ReadonlySet<string> = buildInputs): SourceWatchTarget[] {
    const targets: SourceWatchTarget[] = [...ctx.getConfigFileList(), ...entrypoints, ...inputs, ...files].map((path) => ({ kind: "exact", path }));
    if (typeof configOrPath !== "object") {
      const target = typeof configOrPath === "string" ? resolve(root, configOrPath) : root;
      if (target.endsWith(".css")) targets.push({ kind: "exact", path: target });
      else for (const file of entryDiscoveryFiles) targets.push({ kind: "exact", path: resolve(target, file) });
    }
    targets.push(...sourceWatchTargets(ctx.generator.config.content?.filesystem ?? defaultFilesystemGlobs, scanRoot(), true));
    targets.push(...sourceDeclarationWatchTargets(sourceDeclarationStateOf(ctx)));
    return targets;
  }

  function trackedPaths(files: readonly string[], inputs: ReadonlySet<string> = buildInputs): Set<string> {
    return new Set([...ctx.getConfigFileList(), ...entrypoints, ...inputs, ...files]);
  }

  async function snapshotPathSets(pathSets: readonly ReadonlySet<string>[]): Promise<string[]> {
    const paths = new Set(pathSets.flatMap((set) => [...set]));
    const signatures = new Map(
      await Promise.all(
        [...paths].map(async (file) => {
          try {
            return [file, `${file}:${fileSignature(await stat(file))}`] as const;
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code === "ENOENT") return [file, `${file}:missing`] as const;
            throw error;
          }
        }),
      ),
    );
    return pathSets.map((set) =>
      [...set]
        .sort()
        .map((file) => signatures.get(file))
        .join("|"),
    );
  }

  async function snapshot(files: readonly string[], inputs: ReadonlySet<string> = buildInputs): Promise<string> {
    return (await snapshotPathSets([trackedPaths(files, inputs)]))[0];
  }

  const watchers = new SourceWatchRegistry(
    (directory, onChange, recursive) => watchFileSystem(directory, { recursive }, onChange),
    (target) => {
      if (target !== undefined && stabilizationInputs.has(target)) changeVersion++;
      if (!watchEventsReady) {
        startupChange = true;
        return;
      }
      schedule();
    },
    (error) => {
      void reportError(error);
    },
  );

  function reconcileWatchers(files: readonly string[], inputs: ReadonlySet<string> = buildInputs) {
    watchers.reconcile(planSourceWatches(topologyTargets(files, inputs)));
    stabilizationInputs = trackedPaths(files, inputs);
  }

  function combineErrors(primary: unknown, secondary: unknown, message: string): unknown {
    return new AggregateError([primary, secondary], message);
  }

  function buildInputPaths(result: BuildOutput, existingOnly: boolean): Set<string> {
    return new Set(
      Object.keys(result.metafile?.inputs ?? {})
        .map((file) => (isAbsolute(file) ? file : resolve(root, file)))
        .filter((file) => !existingOnly || existsSync(file)),
    );
  }

  let declarationsBeforeLoad: SourceDeclarationProbe | undefined;
  let declarationBaseline: SourceDeclarationProbe | undefined;

  async function recoverFrom(error: unknown, inputs: ReadonlySet<string> = buildInputs): Promise<void> {
    if (disposed) return;
    let failure = error;
    let files: string[] = [];
    try {
      files = await sourceFiles();
    } catch (sourceError) {
      failure = combineErrors(failure, sourceError, "TeaCSS build and source discovery failed");
    }
    if (disposed) return;
    try {
      reconcileWatchers(files, inputs);
      const declarationState = sourceDeclarationStateOf(ctx);
      const baseline = await probeSourceDeclarations(declarationState, true, declarationsBeforeLoad);
      declarationBaseline = baseline;
      if ((await probeSourceDeclarations(declarationState)).signature !== baseline.signature) {
        forceBuild = true;
        if (watchEventsReady) queued = true;
        else startupChange = true;
      }
    } catch (watchError) {
      failure = combineErrors(failure, watchError, "TeaCSS build and watcher reconciliation failed");
    }
    await reportError(failure);
  }

  async function buildOnce(): Promise<void> {
    if (disposed) return;
    declarationsBeforeLoad = await probeSourceDeclarations(sourceDeclarationStateOf(ctx));
    const attemptChangeVersion = changeVersion;
    const previousInputs = new Set(stabilizationInputs);
    const [beforeLoad] = await snapshotPathSets([previousInputs]);
    if (rootInitialized) {
      await ctx.reloadConfig();
    } else {
      rootInitialized = true;
      await ctx.updateRoot(root);
    }
    if (disposed) return;
    const files = await sourceFiles();
    if (disposed) return;
    reconcileWatchers(files);
    if (disposed) return;
    const declarationState = sourceDeclarationStateOf(ctx);
    const attemptedDeclarations = await probeSourceDeclarations(declarationState, true, declarationsBeforeLoad);
    declarationBaseline = attemptedDeclarations;
    const observedDeclarations = await probeSourceDeclarations(declarationState);
    const declarationsChanged = attemptedDeclarations.signature !== observedDeclarations.signature;
    const [afterLoad] = await snapshotPathSets([previousInputs]);
    const changedDuringLoad = beforeLoad !== afterLoad || declarationsChanged;
    const nextSignature = await snapshot(files);
    if (disposed) return;
    const forced = forceBuild;
    forceBuild = false;
    if (!forced && !changedDuringLoad && version > 0 && latestError === undefined && nextSignature === inputSignature) {
      return;
    }

    const config = configForBuild(await ctx.getConfig());
    if (disposed) return;
    const plugins = [...(buildConfig.plugins ?? []).filter((plugin) => plugin.name !== "teacss"), pluginTeacss(config)];
    const result = await Bun.build(buildConfigForWatch(buildConfig, plugins));
    if (disposed) return;
    if (!result.success) {
      await recoverFrom(result, new Set([...buildInputs, ...buildInputPaths(result, false)]));
      return;
    }

    const nextBuildInputs = buildInputPaths(result, true);
    const currentFiles = await sourceFiles();
    if (disposed) return;
    const discoveredUnwatchedInput = [...nextBuildInputs].some((file) => !stabilizationInputs.has(file));
    reconcileWatchers(currentFiles, nextBuildInputs);
    if (disposed) return;
    const [currentKnownSignature, nextInputSignature] = await snapshotPathSets([trackedPaths(currentFiles), trackedPaths(currentFiles, nextBuildInputs)]);
    if (disposed) return;
    const finalDeclarations = await probeSourceDeclarations(declarationState);
    const requiresStabilization = changedDuringLoad || attemptedDeclarations?.signature !== finalDeclarations?.signature || discoveredUnwatchedInput || currentKnownSignature !== nextSignature || changeVersion !== attemptChangeVersion;

    latestResult = result;
    latestError = undefined;
    version++;
    buildInputs = nextBuildInputs;
    inputSignature = nextInputSignature;
    await invokeCallback("build", onBuild, result);
    if (requiresStabilization) {
      forceBuild = true;
      if (watchEventsReady) queued = true;
      else startupChange = true;
    }
  }

  async function attemptBuild(): Promise<void> {
    try {
      await buildOnce();
    } catch (error) {
      await recoverFrom(error);
    }
  }

  async function drain() {
    do {
      queued = false;
      await attemptBuild();
    } while (queued && !disposed);
  }

  function schedule() {
    if (disposed) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      queued = true;
      if (!running) {
        running = drain().finally(() => {
          running = undefined;
          if (queued && !disposed) schedule();
        });
      }
    }, debounce);
  }

  function stopWatching() {
    disposed = true;
    integrity.retire();
    if (timer) clearTimeout(timer);
    timer = undefined;
    watchers.retire();
  }

  await attemptBuild();
  watchEventsReady = true;
  const integrity = createSourceDeclarationCheck(
    () => sourceDeclarationStateOf(ctx),
    async (current) => {
      if (disposed || timer || queued || current.signature === declarationBaseline?.signature) return;
      if (running) queued = true;
      else schedule();
    },
    reportError,
  );
  if (startupChange) schedule();

  return {
    get error() {
      return latestError;
    },
    get result() {
      return latestResult;
    },
    get version() {
      return version;
    },
    dispose() {
      if (callbackScopes.getStore()?.active) {
        // Stop immediately, but never make a callback wait for its own
        // completion. Disposal from outside the callback still drains it.
        stopWatching();
        return Promise.resolve();
      }
      disposal ??= (async () => {
        stopWatching();
        await integrity.close();
        await running;
        await drainCallbacks();
      })();
      return disposal;
    },
  };
}
