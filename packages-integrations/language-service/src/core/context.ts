import { existsSync } from "node:fs";
import path from "node:path";
import { findEntry } from "@teacss/config";
import type { TeacssGenerator, TeacssPluginContext, UserConfig } from "@teacss/core";
import { createNanoEvents, isCssId, notNull } from "@teacss/core";
import { createContext } from "@teacss/runtime";
import { setBoundedMapValue } from "../utils/bounded-map";
import { isSubdir } from "../utils/position";

/** Transport-agnostic logger so the context manager has no LSP dependency. */
export interface ContextLogger {
  log(message: string): void;
  warn(message: string): void;
}

const noopLogger: ContextLogger = { log() {}, warn() {} };

const excludeFileRE = /[\\/](?:node_modules|dist|\.temp|\.cache)[\\/]/;
const FILE_CONTEXT_CACHE_LIMIT = 100;
const CONFIG_EXISTS_CACHE_LIMIT = 100;

type UnoContext = TeacssPluginContext<UserConfig<any>> | null | undefined;

export class ContextManager {
  public ready: Promise<void>;
  public contextsMap = new Map<string, UnoContext>();
  public configSources: string[] = [];

  private fileContextCache = new Map<string, UnoContext>();
  private configExistsCache = new Map<string, string | false>();
  private loadingContexts = new Map<string, { lifecycleVersion?: number; loadVersion: number; promise: Promise<UnoContext> }>();
  private contextLoadVersions = new Map<string, number>();
  private contextReloadDisposers = new Map<TeacssPluginContext<UserConfig<any>>, () => void>();
  private failedConfigSources = new Map<string, string[]>();
  private discoveredConfigs = new Set<string>();
  private yarnPnpSetupFailures = new Set<string>();
  private lifecycleVersion = 0;

  private workspaceRoots: string[];

  public events = createNanoEvents<{
    reload: () => void;
    unload: (context: TeacssPluginContext<UserConfig<any>>) => void;
    contextLoaded: (context: TeacssPluginContext<UserConfig<any>>) => void;
    contextReload: (context: TeacssPluginContext<UserConfig<any>>) => void;
    contextUnload: (context: TeacssPluginContext<UserConfig<any>>) => void;
  }>();

  constructor(
    public cwd: string,
    private logger: ContextLogger = noopLogger,
    workspaceRoots: string[] = [cwd],
  ) {
    this.workspaceRoots = Array.from(new Set(workspaceRoots.length ? workspaceRoots : [cwd]));
    this.ready = this.reload();
  }

  private log(message: string) {
    this.logger.log(message);
  }

  private warn(message: string) {
    this.logger.warn(message);
  }

  isTarget(id: string) {
    return Array.from(this.contextsMap.keys()).some((cwd) => isSubdir(cwd, id));
  }

  get contexts() {
    return Array.from(new Set(this.contextsMap.values())).filter(notNull);
  }

  async setRoots(roots: string[]) {
    const nextRoots = Array.from(new Set(roots));
    const currentRoots = Array.from(this.contextsMap.keys());
    const configuredRootsUnchanged = this.workspaceRoots.length === nextRoots.length && nextRoots.every((root) => this.workspaceRoots.includes(root));
    const loadedRootsUnchanged = currentRoots.length === nextRoots.length && nextRoots.every((root) => currentRoots.includes(root));

    if (configuredRootsUnchanged && loadedRootsUnchanged) return;

    const lifecycleVersion = ++this.lifecycleVersion;
    this.workspaceRoots = nextRoots;

    for (const root of currentRoots) {
      if (!nextRoots.includes(root)) this.removeContext(root, "contextUnload", true);
    }
    if (lifecycleVersion !== this.lifecycleVersion) return;

    this.resetCaches();
    await this.loadRoots(
      nextRoots.filter((root) => !currentRoots.includes(root)),
      lifecycleVersion,
    );
    if (lifecycleVersion !== this.lifecycleVersion) return;

    this.events.emit("reload");
  }

  async reload() {
    const lifecycleVersion = ++this.lifecycleVersion;
    const dirs = Array.from(this.contextsMap.keys());
    const rootsToLoad = dirs.length ? dirs : this.workspaceRoots;
    for (const dir of dirs) this.removeContext(dir, "contextUnload", false);
    if (lifecycleVersion !== this.lifecycleVersion) return;

    this.resetCaches();
    await this.loadRoots(rootsToLoad, lifecycleVersion);
    if (lifecycleVersion !== this.lifecycleVersion) return;

    this.events.emit("reload");
  }

  async unloadContext(configDir: string) {
    this.removeContext(configDir, "contextUnload", true);
  }

  async unload(configDir: string) {
    this.removeContext(configDir, "unload", true);
  }

  private removeContext(configDir: string, event: "contextUnload" | "unload", cancelPending: boolean) {
    if (cancelPending) {
      this.contextLoadVersions.set(configDir, (this.contextLoadVersions.get(configDir) ?? 0) + 1);
      this.loadingContexts.delete(configDir);
    }

    const context = this.contextsMap.get(configDir);
    if (context === undefined) return;

    this.contextsMap.delete(configDir);
    this.failedConfigSources.delete(configDir);
    this.syncConfigSources();
    if (!context) return;

    this.disposeContextReload(context);
    this.clearFileContextCache(context);
    this.events.emit(event, context);
    if (event === "contextUnload") this.events.emit("reload");
  }

  private syncConfigSources() {
    const activeSources = this.contexts.flatMap((context) => context.getConfigFileList());
    const failedSources = Array.from(this.failedConfigSources.values()).flat();
    const sources = Array.from(new Set([...activeSources, ...failedSources]));
    this.configSources.splice(0, this.configSources.length, ...sources);
  }

  private clearFileContextCache(context: TeacssPluginContext<UserConfig<any>>) {
    for (const [path, ctx] of this.fileContextCache) {
      if (ctx === context) this.fileContextCache.delete(path);
    }
  }

  private resetCaches() {
    this.fileContextCache.clear();
    this.configExistsCache.clear();
  }

  /** Release document-owned lookup state when an editor closes a file. */
  releaseDocument(file: string) {
    this.fileContextCache.delete(file);
    this.invalidateConfigSearchPath(file);
  }

  private invalidateConfigSearchPath(file: string) {
    let directory = path.dirname(file);
    const boundary = this.getWorkspaceBoundary(directory);
    if (!boundary) return;

    while (directory === boundary || isSubdir(boundary, directory)) {
      this.configExistsCache.delete(directory);
      if (directory === boundary) return;
      directory = path.dirname(directory);
    }
  }

  private async loadRoots(roots: string[], lifecycleVersion: number) {
    const requests = roots.map((dir) => ({ dir, loadVersion: this.contextLoadVersions.get(dir) ?? 0 }));
    await Promise.all(
      requests.map(async ({ dir, loadVersion }) => {
        try {
          await this.loadContextInDirectoryWithVersion(dir, lifecycleVersion, loadVersion);
        } catch (e: any) {
          if (lifecycleVersion !== this.lifecycleVersion) return;
          this.warn(`⚠️ Failed to reload context for ${dir}: ${String(e.stack ?? e)}`);
        }
      }),
    );
  }

  async loadContextInDirectory(dir: string): Promise<UnoContext> {
    return this.loadContextInDirectoryWithVersion(dir, undefined, this.contextLoadVersions.get(dir) ?? 0);
  }

  private async loadContextInDirectoryWithVersion(dir: string, lifecycleVersion: number | undefined, loadVersion: number): Promise<UnoContext> {
    if (!this.isLoadCurrent(dir, lifecycleVersion, loadVersion)) return undefined;

    // Return cached context
    const cached = this.contextsMap.get(dir);
    if (cached !== undefined) return cached;

    // Return existing loading promise to prevent race conditions
    const loading = this.loadingContexts.get(dir);
    if (loading && loading.lifecycleVersion === lifecycleVersion && loading.loadVersion === loadVersion) return loading.promise;

    // Start loading and cache the promise
    const loadPromise = this.loadContext(dir, lifecycleVersion, loadVersion);
    this.loadingContexts.set(dir, { lifecycleVersion, loadVersion, promise: loadPromise });

    try {
      return await loadPromise;
    } finally {
      if (this.loadingContexts.get(dir)?.promise === loadPromise) this.loadingContexts.delete(dir);
    }
  }

  private async loadContext(dir: string, lifecycleVersion: number | undefined, loadVersion: number): Promise<UnoContext> {
    // Setup Yarn PnP if present
    this.setupYarnPnp(dir);

    if (!this.discoveredConfigs.has(dir)) this.log(`🛠 Resolving config for ${dir}`);

    // Tooling stays on the TypeScript engine (v02.9 §1.2): rule objects and
    // autocomplete data are read directly from the generator config.
    const context = createContext(dir, { engine: "ts" }, (result) => {
      result.config.details = true;
    });

    let sources: string[] = [];
    try {
      sources = (await context.updateRoot(dir)).sources;
    } catch (e: any) {
      if (!this.isLoadCurrent(dir, lifecycleVersion, loadVersion)) return undefined;
      this.warn(`⚠️ Error on loading config. Config directory: ${dir}`);
      this.warn(String(e.stack ?? e));
      this.failedConfigSources.set(dir, context.getConfigFileList());
      return this.finishLoading(dir, null, lifecycleVersion, loadVersion);
    }

    if (!this.isLoadCurrent(dir, lifecycleVersion, loadVersion)) return undefined;
    this.failedConfigSources.delete(dir);

    if (!sources.length) {
      this.log(`ℹ️ No config sources found in ${dir}`);
      return this.finishLoading(dir, null, lifecycleVersion, loadVersion);
    }

    await context.ready;
    if (!this.isLoadCurrent(dir, lifecycleVersion, loadVersion)) return undefined;
    this.setupContextReload(context);
    this.logConfigInfo(sources, context.generator);
    const result = this.finishLoading(dir, context, lifecycleVersion, loadVersion);
    this.events.emit("contextLoaded", context);
    return result;
  }

  private setupYarnPnp(dir: string) {
    for (const file of [".pnp.js", ".pnp.cjs"]) {
      const pnpPath = path.join(dir, file);
      if (existsSync(pnpPath)) {
        try {
          require(pnpPath).setup();
          this.yarnPnpSetupFailures.delete(pnpPath);
        } catch (error) {
          if (this.yarnPnpSetupFailures.has(pnpPath)) continue;

          this.yarnPnpSetupFailures.add(pnpPath);
          const message = error instanceof Error ? error.message : String(error);
          this.warn(`⚠️ Failed to setup Yarn PnP from ${pnpPath}: ${message}`);
        }
      }
    }
  }

  private setupContextReload(context: TeacssPluginContext<UserConfig<any>>) {
    this.disposeContextReload(context);
    const dispose = context.onReload(() => {
      // Clear stale file context cache entries
      for (const [path, ctx] of this.fileContextCache) {
        if (ctx === context || !ctx) this.fileContextCache.delete(path);
      }
      this.configExistsCache.clear();
      this.syncConfigSources();
      this.events.emit("contextReload", context);
    });
    this.contextReloadDisposers.set(context, dispose);

    // Clean up null entries
    for (const [path, ctx] of this.fileContextCache) {
      if (!ctx) this.fileContextCache.delete(path);
    }
  }

  private disposeContextReload(context: TeacssPluginContext<UserConfig<any>>) {
    this.contextReloadDisposers.get(context)?.();
    this.contextReloadDisposers.delete(context);
  }

  private isLoadCurrent(dir: string, lifecycleVersion: number | undefined, loadVersion: number) {
    return (lifecycleVersion === undefined || lifecycleVersion === this.lifecycleVersion) && loadVersion === (this.contextLoadVersions.get(dir) ?? 0);
  }

  private logConfigInfo(sources: string[], generator: TeacssGenerator) {
    const sourcesStr = sources.length === 1 ? sources[0] : `\n${sources.map((s) => `  - ${s}`).join("\n")}`;
    this.log(`🛠 New configuration loaded from ${sourcesStr}`);
    this.log(`ℹ️ ${generator.config.presets.length} presets, ${generator.config.rulesSize} rules, ${generator.config.shortcuts.length} shortcuts, ${generator.config.variants.length} variants, ${generator.config.transformers?.length || 0} transformers loaded`);
  }

  private finishLoading(dir: string, context: UnoContext, lifecycleVersion: number | undefined, loadVersion: number) {
    if (!this.isLoadCurrent(dir, lifecycleVersion, loadVersion)) return undefined;
    if (!this.contextsMap.has(dir)) this.contextsMap.set(dir, context);
    this.syncConfigSources();

    this.fileContextCache.clear();
    this.events.emit("reload");

    const enabledContexts =
      Array.from(this.contextsMap.entries())
        .filter(([, ctx]) => ctx)
        .map(([dir]) => dir)
        .join(", ") || "[none]";

    this.log(`🗂️ Enabled context: ${enabledContexts}`);

    return context;
  }

  async resolveClosestContext(code: string, file: string): Promise<UnoContext | undefined> {
    if (excludeFileRE.test(file)) return undefined;

    // Return cached result
    if (this.fileContextCache.has(file)) {
      const context = this.fileContextCache.get(file);
      setBoundedMapValue(this.fileContextCache, file, context, FILE_CONTEXT_CACHE_LIMIT);
      return context;
    }

    // Discover the nearest CSS entry before falling back to an already loaded
    // parent context. Monorepos can add package-local entries below a root
    // context that was loaded during initialization.
    const discovered = await this.discoverAndLoadConfig(file);
    if (discovered) return discovered;

    // Find in already loaded contexts (sorted by depth)
    const entries = Array.from(this.contextsMap.entries()).sort((a, b) => b[0].length - a[0].length);

    // First pass: strict match (filter + subdir check)
    for (const [configDir, context] of entries) {
      if (!context || !isSubdir(configDir, file)) continue;

      if (context.filter(code, file) || isCssId(file)) {
        setBoundedMapValue(this.fileContextCache, file, context, FILE_CONTEXT_CACHE_LIMIT);
        return context;
      }
    }

    // Second pass: subdir match only (fallback)
    for (const [configDir, context] of entries) {
      if (context && isSubdir(configDir, file)) {
        setBoundedMapValue(this.fileContextCache, file, context, FILE_CONTEXT_CACHE_LIMIT);
        return context;
      }
    }

    return undefined;
  }

  private async discoverAndLoadConfig(file: string): Promise<UnoContext> {
    const lifecycleVersion = this.lifecycleVersion;
    const configDir = await this.findConfigDirectory(path.dirname(file), lifecycleVersion);

    if (lifecycleVersion !== this.lifecycleVersion || !configDir || this.contextsMap.has(configDir)) return undefined;

    // Log only on first discovery
    if (!this.discoveredConfigs.has(configDir)) {
      this.log(`🔍 Discovered config in ${configDir}`);
      this.discoveredConfigs.add(configDir);
    }

    const loadVersion = this.contextLoadVersions.get(configDir) ?? 0;
    await this.loadContextInDirectoryWithVersion(configDir, lifecycleVersion, loadVersion);

    if (!this.isLoadCurrent(configDir, lifecycleVersion, loadVersion)) return undefined;

    const context = this.contextsMap.get(configDir);
    if (context) setBoundedMapValue(this.fileContextCache, file, context, FILE_CONTEXT_CACHE_LIMIT);

    return context;
  }

  private async findConfigDirectory(startDir: string, lifecycleVersion: number): Promise<string | undefined> {
    // Check cache first
    const cached = this.configExistsCache.get(startDir);
    if (cached !== undefined) {
      setBoundedMapValue(this.configExistsCache, startDir, cached, CONFIG_EXISTS_CACHE_LIMIT);
      return cached || undefined;
    }

    const searchBoundary = this.getWorkspaceBoundary(startDir);
    if (!searchBoundary) return undefined;

    const root = path.parse(startDir).root;
    const searchedDirs: string[] = [];
    let dir = startDir;

    // Search upwards until we find a TeaCSS CSS entry or hit the boundary.
    while (dir !== root && (isSubdir(searchBoundary, dir) || dir === searchBoundary)) {
      searchedDirs.push(dir);

      // Check if this directory is already cached
      const cached = this.configExistsCache.get(dir);
      if (cached !== undefined) {
        setBoundedMapValue(this.configExistsCache, dir, cached, CONFIG_EXISTS_CACHE_LIMIT);
        this.cacheSearchPath(searchedDirs, cached || false);
        return cached || undefined;
      }

      // Check for CSS entry sources.
      const hasConfig = await this.hasConfigFiles(dir);
      if (lifecycleVersion !== this.lifecycleVersion) return undefined;
      if (hasConfig) {
        this.cacheSearchPath(searchedDirs, dir);
        return dir;
      }

      dir = path.dirname(dir);
    }

    // No config found
    this.cacheSearchPath(searchedDirs, false);
    return undefined;
  }

  private getWorkspaceBoundary(dir: string): string | undefined {
    return [...this.workspaceRoots, ...this.contextsMap.keys()].filter((root) => root === dir || isSubdir(root, dir)).sort((a, b) => b.length - a.length)[0];
  }

  private async hasConfigFiles(dir: string): Promise<boolean> {
    // Framework configs are project markers, not TeaCSS configuration roots.
    // Only a real CSS entry may end an upward search.
    return !!findEntry(dir);
  }

  private cacheSearchPath(dirs: string[], result: string | false) {
    for (const dir of dirs) setBoundedMapValue(this.configExistsCache, dir, result, CONFIG_EXISTS_CACHE_LIMIT);
  }
}
