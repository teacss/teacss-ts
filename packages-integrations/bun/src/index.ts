import { AsyncLocalStorage } from "node:async_hooks";
import { existsSync, type Stats, statSync, watch as watchFileSystem } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { dirname, isAbsolute, resolve } from "node:path";
import process from "node:process";
import type { UserConfig, UserConfigDefaults } from "@teacss/core";
import transformerDirectives from "@teacss/directives";
import { applyTransformerPipeline, createContext, defaultFilesystemGlobs } from "@teacss/runtime";
import { DEFAULT_SOURCE_IGNORE, generateSources, readSourceFile } from "@teacss/runtime/source-generation";
import type { BuildConfig, BuildOutput, BunPlugin } from "bun";
import { glob } from "tinyglobby";
import { buildConfigForWatch, sourceWatchTarget, TransactionalWatchers } from "./watch-runtime";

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
 * Configuration comes from the CSS entry (`index.css` with `@preset` / `@source`
 * / `@custom`) or an inline `UserConfig` — there is no `teacss.config.*` file.
 * Like `@teacss/rsbuild`, this path does not run source transformers (so the
 * `:css:` compile-class transform is not applied here).
 */
export function pluginTeacss(configOrPath?: UserConfig<object> | string, defaults: UserConfigDefaults = {}): BunPlugin {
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
          const files = await glob(globs, { cwd: scanRoot(), absolute: true, ignore });
          const sources = files.map(readSourceFile);
          const { css } = await generateSources(ctx.generator, files, sources, { minify: false });
          return { contents: css, loader: "css" as const };
        }),
      );

      // Every `.css` → inline the authoring directives.
      build.onLoad({ filter: CSS_RE }, (args) =>
        trackLoad(async () => {
          const code = await readFile(args.path, "utf8");
          transformedModules.add(args.path);
          const transformed = await applyTransformerPipeline(ctx, code, args.path);
          return { contents: transformed?.code ?? code, loader: "css" as const };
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

function existingWatchDirectory(target: string): string {
  let current = target;
  const currentStats = statSync(current, { throwIfNoEntry: false });
  if (currentStats?.isFile()) current = dirname(current);
  while (!existsSync(current)) {
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return current;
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
  const { configOrPath, defaults = {}, debounce = 50, onBuild, onError } = options;
  // Watch sessions are development: default unmatched-token reporting on
  // (caller defaults and explicit config both still win).
  const ctx = createContext<UserConfig<object>>(configOrPath, { unmatched: "warn", ...defaults });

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
    return await glob(globs, { cwd: scanRoot(), absolute: true, ignore });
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

  function topologyTargets(files: readonly string[], inputs: ReadonlySet<string> = buildInputs): Set<string> {
    const targets = new Set<string>([...ctx.getConfigFileList(), ...entrypoints, ...inputs, ...files]);
    if (typeof configOrPath !== "object") {
      const target = typeof configOrPath === "string" ? resolve(root, configOrPath) : root;
      targets.add(target);
    }
    const base = scanRoot();
    for (const pattern of ctx.generator.config.content?.filesystem ?? defaultFilesystemGlobs) {
      if (!pattern.startsWith("!")) targets.add(sourceWatchTarget(base, pattern));
    }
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

  const watchers = new TransactionalWatchers(
    (directory, onChange) => watchFileSystem(directory, { recursive: true }, onChange),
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
      if (!watchEventsReady) startupChange = true;
      else schedule();
    },
  );

  function reconcileWatchers(files: readonly string[], inputs: ReadonlySet<string> = buildInputs) {
    stabilizationInputs = trackedPaths(files, inputs);
    return watchers.reconcile(Array.from(topologyTargets(files, inputs), existingWatchDirectory));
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
    } catch (watchError) {
      failure = combineErrors(failure, watchError, "TeaCSS build and watcher reconciliation failed");
    }
    await reportError(failure);
  }

  async function buildOnce(): Promise<void> {
    if (disposed) return;
    const attemptChangeVersion = changeVersion;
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
    const nextSignature = await snapshot(files);
    if (disposed) return;
    const forced = forceBuild;
    forceBuild = false;
    if (!forced && version > 0 && latestError === undefined && nextSignature === inputSignature) {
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
    const discoveredUnwatchedInput = [...nextBuildInputs].some((file) => !watchers.covers(file));
    reconcileWatchers(currentFiles, nextBuildInputs);
    if (disposed) return;
    const [currentKnownSignature, nextInputSignature] = await snapshotPathSets([trackedPaths(currentFiles), trackedPaths(currentFiles, nextBuildInputs)]);
    if (disposed) return;
    const requiresStabilization = discoveredUnwatchedInput || currentKnownSignature !== nextSignature || changeVersion !== attemptChangeVersion;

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
    if (timer) clearTimeout(timer);
    timer = undefined;
    watchers.dispose();
  }

  await attemptBuild();
  watchEventsReady = true;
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
        await running;
        await drainCallbacks();
      })();
      return disposal;
    },
  };
}
