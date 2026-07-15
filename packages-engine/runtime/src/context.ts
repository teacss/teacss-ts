import process from "node:process";
import type { LoadConfigResult, LoadConfigSource } from "@teacss/config";
import { createRecoveryConfigLoader } from "@teacss/config";
import type { TeacssGenerator, TeacssPluginContext, UserConfig, UserConfigDefaults } from "@teacss/core";
import { BetterMap, CSS_PLACEHOLDER, createGenerator, escapeRegExp, IGNORE_COMMENT, INCLUDE_COMMENT, SKIP_COMMENT_RE } from "@teacss/core";
import { createFilter } from "unplugin-utils";
import { defaultPipelineExclude, defaultPipelineInclude } from "./defaults";
import { deprecationCheck } from "./deprecation";

export function createContext<Config extends UserConfig<any> = UserConfig<any>>(configOrPath?: Config | string, defaults: UserConfigDefaults = {}, extraConfigSources: LoadConfigSource[] = [], resolveConfigResult: (config: LoadConfigResult<Config>) => void = () => {}): TeacssPluginContext<Config> {
  let context: TeacssPluginContext<Config>;
  let root = process.cwd();
  let rawConfig = {} as Config;
  let configFileList: string[] = [];
  let generator: TeacssGenerator;
  const _generator = createGenerator(rawConfig, defaults).then((r) => {
    generator = r;
    return r;
  });
  let rollupFilter = createFilter(defaultPipelineInclude, defaultPipelineExclude, { resolve: typeof configOrPath === "string" ? configOrPath : root });

  const invalidations: Array<() => void> = [];
  const reloadListeners: Array<() => void> = [];

  const modules = new BetterMap<string, string>();
  const moduleTokens = new BetterMap<string, Set<string>>();
  // Request identity prevents slower extraction work from overwriting a newer
  // update (or restoring a module that has since been removed).
  const latestModuleExtractions = new Map<string, object>();
  const tokens = new Set<string>();
  const tasks: Promise<void>[] = [];
  const affectedModules = new Set<string>();

  const loadConfig = createRecoveryConfigLoader<Config>();

  let reloadVersion = 0;
  let reloadQueue: Promise<void> = Promise.resolve();
  let ready: Promise<LoadConfigResult<Config>>;
  ready = scheduleReload();

  async function runReload(version: number, requestRoot: string) {
    await _generator;
    const result = await loadConfig(requestRoot, configOrPath, extraConfigSources, defaults);
    if (version !== reloadVersion) return result;

    resolveConfigResult(result);
    deprecationCheck(result.config);

    await generator.setConfig(result.config);
    if (version !== reloadVersion) return result;

    rawConfig = result.config;
    configFileList = result.sources;
    rollupFilter = rawConfig.content?.pipeline === false ? () => false : createFilter(rawConfig.content?.pipeline?.include || defaultPipelineInclude, rawConfig.content?.pipeline?.exclude || defaultPipelineExclude, { resolve: typeof configOrPath === "string" ? configOrPath : requestRoot });
    const pendingModules: Array<{ code: string; id: string; request: object }> = [];
    for (const [id, code] of modules) {
      const request = {};
      latestModuleExtractions.set(id, request);
      if (!filter(code, id)) {
        modules.delete(id);
        latestModuleExtractions.delete(id);
        continue;
      }
      pendingModules.push({ code, id, request });
    }
    moduleTokens.clear();
    tokens.clear();
    await Promise.all(
      pendingModules.map(async ({ code, id, request }) => {
        const next = new Set<string>();
        try {
          await generator.applyExtractors(code.replace(SKIP_COMMENT_RE, ""), id, next);
          if (latestModuleExtractions.get(id) === request) moduleTokens.set(id, next);
        } finally {
          if (latestModuleExtractions.get(id) === request) latestModuleExtractions.delete(id);
        }
      }),
    );
    if (version !== reloadVersion) return result;

    rebuildTokens();
    invalidate();
    dispatchReload();

    return result;
  }

  function scheduleReload() {
    const version = ++reloadVersion;
    const requestRoot = root;
    const request = reloadQueue.then(() => runReload(version, requestRoot));
    reloadQueue = request.then(
      () => {},
      () => {},
    );
    ready = request;
    return request;
  }

  function reloadConfig() {
    return scheduleReload();
  }

  async function updateRoot(newRoot: string) {
    if (newRoot !== root) {
      root = newRoot;
      reloadConfig();
    }
    return await ready;
  }

  function invalidate() {
    [...invalidations].forEach((cb) => cb());
  }

  function dispatchReload() {
    [...reloadListeners].forEach((cb) => cb());
  }

  function subscribe(listeners: Array<() => void>, fn: () => void) {
    const listener = () => fn();
    listeners.push(listener);
    return () => {
      const index = listeners.indexOf(listener);
      if (index >= 0) listeners.splice(index, 1);
    };
  }

  function rebuildTokens() {
    tokens.clear();
    for (const owned of moduleTokens.values()) {
      for (const token of owned) tokens.add(token);
    }
  }

  function sameSet(a: Set<string> | undefined, b: Set<string>) {
    if (!a || a.size !== b.size) return false;
    for (const token of b) if (!a.has(token)) return false;
    return true;
  }

  async function extract(code: string, id?: string) {
    const generator = await _generator;
    const cleaned = code.replace(SKIP_COMMENT_RE, "");
    if (id) {
      const request = {};
      latestModuleExtractions.set(id, request);

      if (!code) {
        modules.delete(id);
        const changed = moduleTokens.delete(id);
        latestModuleExtractions.delete(id);
        if (changed) {
          rebuildTokens();
          invalidate();
        }
        for (const transformer of generator.config.transformers ?? []) await transformer.onModuleRemoved?.(id, context);
        return;
      }

      modules.set(id, code);
      const next = new Set<string>();
      try {
        await generator.applyExtractors(cleaned, id, next);
        if (latestModuleExtractions.get(id) !== request || sameSet(moduleTokens.get(id), next)) return;
        moduleTokens.set(id, next);
        rebuildTokens();
        invalidate();
      } finally {
        if (latestModuleExtractions.get(id) === request) latestModuleExtractions.delete(id);
      }
      return;
    }
    const activeConfig = generator.config;
    const next = new Set(tokens);
    await generator.applyExtractors(cleaned, id, next);
    if (generator.config !== activeConfig) return;

    const before = tokens.size;
    for (const token of next) tokens.add(token);
    if (tokens.size > before) invalidate();
  }

  function filter(code: string, id: string) {
    if (code.includes(IGNORE_COMMENT)) return false;
    return code.includes(INCLUDE_COMMENT) || code.includes(CSS_PLACEHOLDER) || rollupFilter(id.replace(/\?v=\w+$/, ""));
  }

  async function getConfig() {
    await ready;
    return rawConfig;
  }

  async function flushTasks() {
    const _tasks = [...tasks];
    try {
      await Promise.all(_tasks);
    } finally {
      for (const task of _tasks) {
        const index = tasks.indexOf(task);
        if (index >= 0) tasks.splice(index, 1);
      }
    }
  }

  /**
   * Get regexes to match virtual module ids
   */
  const vmpCache = new Map<string, { prefix: string; RESOLVED_ID_WITH_QUERY_RE: RegExp; RESOLVED_ID_RE: RegExp }>();
  async function getVMPRegexes(): Promise<{ prefix: string; RESOLVED_ID_WITH_QUERY_RE: RegExp; RESOLVED_ID_RE: RegExp }> {
    const config = await getConfig();
    const prefix = config.virtualModulePrefix || "__tea";

    if (vmpCache.has(prefix)) return vmpCache.get(prefix)!;

    const escapedPrefix = escapeRegExp(prefix);
    const RESOLVED_ID_WITH_QUERY_RE = new RegExp(`[/\\\\]${escapedPrefix}(_.*?)?\\.css(\\?.*)?$`);
    const RESOLVED_ID_RE = new RegExp(`[/\\\\]${escapedPrefix}(?:_(.*?))?\\.css$`);
    const regexes = {
      prefix,
      RESOLVED_ID_WITH_QUERY_RE,
      RESOLVED_ID_RE,
    };
    vmpCache.set(prefix, regexes);
    return regexes;
  }

  context = {
    get ready() {
      return ready;
    },
    tokens,
    modules,
    affectedModules,
    tasks,
    flushTasks,
    invalidate,
    onInvalidate(fn: () => void) {
      return subscribe(invalidations, fn);
    },
    filter,
    reloadConfig,
    onReload(fn: () => void) {
      return subscribe(reloadListeners, fn);
    },
    get generator() {
      if (!generator) throw new Error("Run `await context.ready` before accessing `context.generator`");
      return generator;
    },
    extract,
    getConfig,
    get root() {
      return root;
    },
    updateRoot,
    getConfigFileList: () => configFileList,
    getVMPRegexes,
  };
  return context;
}
