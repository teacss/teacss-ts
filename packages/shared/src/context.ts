import process from "node:process";
import type { LoadConfigResult, LoadConfigSource } from "@teacss/config";
import { createRecoveryConfigLoader } from "@teacss/config";
import type { TeacssGenerator, TeacssPluginContext, UserConfig, UserConfigDefaults } from "@teacss/core";
import { BetterMap, createGenerator } from "@teacss/core";
import { createFilter } from "unplugin-utils";
import { CSS_PLACEHOLDER, IGNORE_COMMENT, INCLUDE_COMMENT, SKIP_COMMENT_RE } from "./constants";
import { defaultPipelineExclude, defaultPipelineInclude } from "./defaults";
import { deprecationCheck } from "./deprecation";

export function createContext<Config extends UserConfig<any> = UserConfig<any>>(configOrPath?: Config | string, defaults: UserConfigDefaults = {}, extraConfigSources: LoadConfigSource[] = [], resolveConfigResult: (config: LoadConfigResult<Config>) => void = () => {}): TeacssPluginContext<Config> {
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
  const tokens = new Set<string>();
  const tasks: Promise<void>[] = [];
  const affectedModules = new Set<string>();

  const loadConfig = createRecoveryConfigLoader<Config>();

  let ready = reloadConfig();

  async function reloadConfig() {
    await _generator;
    const result = await loadConfig(root, configOrPath, extraConfigSources, defaults);
    resolveConfigResult(result);
    deprecationCheck(result.config);

    rawConfig = result.config;
    configFileList = result.sources;
    await generator.setConfig(rawConfig);
    generator.config.envMode = "dev";
    rollupFilter = rawConfig.content?.pipeline === false ? () => false : createFilter(rawConfig.content?.pipeline?.include || defaultPipelineInclude, rawConfig.content?.pipeline?.exclude || defaultPipelineExclude, { resolve: typeof configOrPath === "string" ? configOrPath : root });
    tokens.clear();
    await Promise.all(modules.map((code, id) => generator.applyExtractors(code.replace(SKIP_COMMENT_RE, ""), id, tokens)));
    invalidate();
    dispatchReload();

    return result;
  }

  async function updateRoot(newRoot: string) {
    if (newRoot !== root) {
      root = newRoot;
      ready = reloadConfig();
    }
    return await ready;
  }

  function invalidate() {
    // biome-ignore lint/suspicious/useIterableCallbackReturn: ignore
    invalidations.forEach((cb) => cb());
  }

  function dispatchReload() {
    // biome-ignore lint/suspicious/useIterableCallbackReturn: ignore
    reloadListeners.forEach((cb) => cb());
  }

  async function extract(code: string, id?: string) {
    const generator = await _generator;
    if (id) modules.set(id, code);
    const len = tokens.size;
    await generator.applyExtractors(code.replace(SKIP_COMMENT_RE, ""), id, tokens);
    if (tokens.size > len) invalidate();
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
    await Promise.all(_tasks);
    if (tasks[0] === _tasks[0]) tasks.splice(0, _tasks.length);
  }

  /**
   * Get regexes to match virtual module ids
   */
  const vmpCache = new Map<string, { prefix: string; RESOLVED_ID_WITH_QUERY_RE: RegExp; RESOLVED_ID_RE: RegExp }>();
  async function getVMPRegexes(): Promise<{ prefix: string; RESOLVED_ID_WITH_QUERY_RE: RegExp; RESOLVED_ID_RE: RegExp }> {
    const config = await getConfig();
    const prefix = config.virtualModulePrefix || "__tea";

    if (vmpCache.has(prefix)) return vmpCache.get(prefix)!;

    const RESOLVED_ID_WITH_QUERY_RE = new RegExp(`[/\\\\]${prefix}(_.*?)?\\.css(\\?.*)?$`);
    const RESOLVED_ID_RE = new RegExp(`[/\\\\]${prefix}(?:_(.*?))?.css$`);
    const regexes = {
      prefix,
      RESOLVED_ID_WITH_QUERY_RE,
      RESOLVED_ID_RE,
    };
    vmpCache.set(prefix, regexes);
    return regexes;
  }

  return {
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
      invalidations.push(fn);
    },
    filter,
    reloadConfig,
    onReload(fn: () => void) {
      reloadListeners.push(fn);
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
}
