import process from "node:process";
import type { LoadConfigResult, LoadConfigSource } from "@teacss/config";
import { createRecoveryConfigLoader } from "@teacss/config";
import type { SourceCodeTransformer, TeacssGenerator, TeacssPluginContext, UserConfig, UserConfigDefaults } from "@teacss/core";
import { BetterMap, CSS_PLACEHOLDER, createGenerator, escapeRegExp, IGNORE_COMMENT, INCLUDE_COMMENT } from "@teacss/core";
import { createFilter } from "unplugin-utils";
import { defaultPipelineExclude, defaultPipelineInclude } from "./defaults";
import { deprecationCheck } from "./deprecation";
import {
  acquireModuleLifecycle,
  beginModuleExtraction,
  forgetModuleContent,
  forgetModuleOutput,
  forgetModuleSource,
  getModuleContent,
  getModuleContents,
  getModuleSource,
  getModuleSources,
  isModuleCleanupActive,
  markModuleRemoved,
  rememberModuleContent,
  rememberModuleOutput,
  runModuleCleanup,
  wasModuleRemoved,
} from "./module-state";
import { stripSkippedCode } from "./skip-code";
import { createTransformerContext, getTransformerContext, setTransformerContext, type TransformerContextController } from "./transformer-context";
import { replayTransformerPipeline } from "./transformers";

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
  const moduleVersions = new Map<string, number>();
  // Request identity prevents slower extraction work from overwriting a newer
  // update (or restoring a module that has since been removed).
  const latestModuleExtractions = new Map<string, object>();
  const tokens = new Set<string>();
  const tasks: Promise<void>[] = [];
  const affectedModules = new Set<string>();

  const loadConfig = createRecoveryConfigLoader<Config>();

  let reloadVersion = 0;
  let reloadQueue: Promise<void> = Promise.resolve();
  let hasCommittedConfig = false;
  let activeTransformerContext: TransformerContextController<Config> | undefined;
  let ready: Promise<LoadConfigResult<Config>>;
  ready = scheduleReload();

  function createPipelineFilter(config: Pick<UserConfig, "content">, requestRoot: string) {
    return config.content?.pipeline === false ? () => false : createFilter(config.content?.pipeline?.include || defaultPipelineInclude, config.content?.pipeline?.exclude || defaultPipelineExclude, { resolve: typeof configOrPath === "string" ? configOrPath : requestRoot });
  }

  function filterWith(code: string, id: string, pipelineFilter: (id: string) => boolean) {
    if (code.includes(IGNORE_COMMENT)) return false;
    return code.includes(INCLUDE_COMMENT) || code.includes(CSS_PLACEHOLDER) || pipelineFilter(id.replace(/\?v=\w+$/, ""));
  }

  function reportRuntimeErrors(label: string, errors: readonly unknown[]) {
    if (!errors.length) return;
    console.error(`[@teacss/runtime] ${label}:`, new AggregateError(errors, label));
  }

  async function notifyModuleRemoved(transformers: readonly SourceCodeTransformer[], id: string, transformerContext: TeacssPluginContext = getTransformerContext(context)) {
    const errors: unknown[] = [];
    for (const transformer of transformers) {
      try {
        await runModuleCleanup(context, id, async () => await transformer.onModuleRemoved?.(id, transformerContext));
      } catch (error) {
        errors.push(error);
      }
    }
    return errors;
  }

  async function runReload(version: number, requestRoot: string) {
    await _generator;
    const result = await loadConfig(requestRoot, configOrPath, extraConfigSources, defaults);
    if (version !== reloadVersion) return result;

    // Watch topology follows the latest resolved attempt, independently of the
    // active runtime snapshot, so a candidate file can trigger recovery even if
    // transformer or extractor staging fails later.
    configFileList = result.sources;
    resolveConfigResult(result);
    deprecationCheck(result.config);

    const previousTransformers = [...(generator.config.transformers ?? [])];

    while (version === reloadVersion) {
      const prepared = await generator.prepareConfig(result.config);
      if (version !== reloadVersion) return result;
      const nextFilter = createPipelineFilter(prepared.config, requestRoot);
      const stagingFilter = (code: string, id: string) => filterWith(code, id, nextFilter);
      const snapshotIds = new Set([...modules.keys(), ...Array.from(getModuleSources(context), ([id]) => id), ...Array.from(getModuleContents(context), ([id]) => id)]);
      const snapshot = Array.from(snapshotIds, (id) => ({ code: modules.get(id), content: getModuleContent(context, id), id, source: getModuleSource(context, id), version: moduleVersions.get(id) ?? 0 }));
      const nextTransformerContext = createTransformerContext(
        context,
        prepared,
        result,
        stagingFilter,
        snapshot.flatMap(({ code, content, id, source }): Array<readonly [string, string]> => {
          const input = source ?? content ?? code;
          return input != null && stagingFilter(input, id) ? [[id, code ?? content ?? input]] : [];
        }),
      );
      let stagedModules: Array<{ code: string | undefined; content: string | undefined; id: string; included: boolean; next: Set<string>; output: string; source: string | undefined; version: number }>;

      try {
        const settledModules = await Promise.allSettled(
          snapshot.map(async ({ code, content, id, source, version: moduleVersion }) => {
            const input = source ?? content ?? code;
            if (input == null) throw new Error(`Missing source for tracked module "${id}"`);
            const included = stagingFilter(input, id);
            let output = code ?? content ?? input;
            if (source != null) {
              const transformed = await replayTransformerPipeline(nextTransformerContext.context, source, id);
              output = transformed?.code ?? source;
            }
            const next = new Set<string>();
            if (included) await prepared.generator.applyExtractors(stripSkippedCode(output), id, next);
            return { code, content, id, included, next, output, source, version: moduleVersion };
          }),
        );
        const replayErrors = settledModules.filter((item): item is PromiseRejectedResult => item.status === "rejected").map(({ reason }) => reason);
        const stagingErrors = [...replayErrors];
        try {
          await nextTransformerContext.context.flushTasks();
        } catch (error) {
          if (error instanceof AggregateError) stagingErrors.push(...error.errors);
          else stagingErrors.push(error);
        }
        if (stagingErrors.length === 1) throw stagingErrors[0];
        if (stagingErrors.length > 1) throw new AggregateError(stagingErrors, "Failed to stage modules during config reload");
        stagedModules = settledModules.filter((item): item is PromiseFulfilledResult<(typeof stagedModules)[number]> => item.status === "fulfilled").map(({ value }) => value);
      } catch (error) {
        const cleanupErrors = await discardStagedTransformers(
          prepared.config.transformers ?? [],
          snapshot.map(({ id }) => id),
          nextTransformerContext,
        );
        if (cleanupErrors.length) throw new AggregateError([error, ...cleanupErrors], "Failed to stage runtime configuration");
        throw error;
      }

      const stagedTransformerModules = Array.from(nextTransformerContext.stagedExtractions, ([id, { code, tokens: next }]) => ({ code, id, next: new Set(next) }));
      const stagedLifecycleIds = Array.from(new Set([...stagedModules.map(({ id }) => id), ...stagedTransformerModules.map(({ id }) => id)]));
      const stagedRemovedIds = new Set(stagedTransformerModules.filter(({ code }) => !code).map(({ id }) => id));

      if (version !== reloadVersion) {
        const cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], stagedLifecycleIds, nextTransformerContext);
        reportRuntimeErrors("Superseded configuration cleanup failed", cleanupErrors);
        return result;
      }

      const releases = await Promise.all(stagedLifecycleIds.map((id) => acquireModuleLifecycle(context, id)));
      const currentIds = new Set([...modules.keys(), ...Array.from(getModuleSources(context), ([id]) => id), ...Array.from(getModuleContents(context), ([id]) => id)]);
      const stable =
        version === reloadVersion &&
        currentIds.size === stagedModules.length &&
        stagedModules.every(({ code, content, id, source, version: moduleVersion }) => currentIds.has(id) && modules.get(id) === code && getModuleContent(context, id) === content && (moduleVersions.get(id) ?? 0) === moduleVersion && getModuleSource(context, id) === source);

      if (!stable) {
        for (const release of releases) release();
        const cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], stagedLifecycleIds, nextTransformerContext);
        if (cleanupErrors.length) throw new AggregateError(cleanupErrors, "Failed to discard unstable runtime configuration");
        continue;
      }

      const previousTransformerContext = activeTransformerContext;
      const stagedTransformerTokens = new Set(nextTransformerContext.stagedTokens);
      let committed = false;
      try {
        previousTransformerContext?.deactivate();
        nextTransformerContext.activate();
        setTransformerContext(context, nextTransformerContext.context);
        if (!generator.commitConfig(prepared)) {
          previousTransformerContext?.activate();
          setTransformerContext(context, previousTransformerContext?.context);
          const cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], stagedLifecycleIds, nextTransformerContext);
          reportRuntimeErrors("Uncommitted configuration cleanup failed", cleanupErrors);
          return result;
        }
        committed = true;
      } catch (error) {
        previousTransformerContext?.activate();
        setTransformerContext(context, previousTransformerContext?.context);
        const cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], stagedLifecycleIds, nextTransformerContext);
        if (cleanupErrors.length) throw new AggregateError([error, ...cleanupErrors], "Failed to commit runtime configuration");
        throw error;
      } finally {
        if (!committed) for (const release of releases) release();
      }

      const cleanupErrors: unknown[] = [];

      try {
        activeTransformerContext = nextTransformerContext;
        rawConfig = result.config;
        rollupFilter = nextFilter;
        hasCommittedConfig = true;

        const retainedTransformers = new Set(prepared.config.transformers ?? []);
        const removedTransformers = previousTransformers.filter((transformer) => !retainedTransformers.has(transformer));
        for (const module of stagedModules) {
          const transformers = stagedRemovedIds.has(module.id) || !module.included || module.source != null ? previousTransformers : removedTransformers;
          if (!transformers.length) continue;
          cleanupErrors.push(...(await notifyModuleRemoved(transformers, module.id, previousTransformerContext?.context ?? context)));
        }

        for (const module of stagedModules) {
          if (module.source != null) rememberModuleOutput(context, module.id, module.output, module.source);
          if (!module.included) {
            modules.delete(module.id);
            moduleTokens.delete(module.id);
            latestModuleExtractions.delete(module.id);
            if (module.source == null) forgetModuleSource(context, module.id);
            continue;
          }
          modules.set(module.id, module.output);
          moduleTokens.set(module.id, module.next);
          rememberModuleContent(context, module.id, module.output);
        }

        for (const module of stagedTransformerModules) {
          if (!module.code) {
            markModuleRemoved(context, module.id);
            const moduleVersion = (moduleVersions.get(module.id) ?? 0) + 1;
            moduleVersions.set(module.id, moduleVersion);
            modules.delete(module.id);
            moduleTokens.delete(module.id);
            latestModuleExtractions.delete(module.id);
            forgetModuleContent(context, module.id);
            forgetModuleOutput(context, module.id);
            forgetModuleSource(context, module.id);
            if (moduleVersions.get(module.id) === moduleVersion) moduleVersions.delete(module.id);
            cleanupErrors.push(...(await notifyModuleRemoved(prepared.config.transformers ?? [], module.id, nextTransformerContext.context)));
            continue;
          }
          modules.set(module.id, module.code);
          moduleTokens.set(module.id, module.next);
          rememberModuleContent(context, module.id, module.code);
        }

        rebuildTokens();
        for (const token of stagedTransformerTokens) tokens.add(token);
        invalidate();
        dispatchReload();
      } finally {
        previousTransformerContext?.detach();
        for (const release of releases) release();
      }

      reportRuntimeErrors("Post-commit module cleanup failed", cleanupErrors);

      return result;
    }

    return result;
  }

  async function discardStagedTransformers(transformers: readonly SourceCodeTransformer[], ids: string[], transformerContext: TransformerContextController<Config>) {
    const errors: unknown[] = [];
    try {
      for (const id of ids) {
        errors.push(...(await notifyModuleRemoved(transformers, id, transformerContext.context)));
      }
    } finally {
      transformerContext.detach();
    }
    return errors;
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
    const errors: unknown[] = [];
    for (const callback of [...invalidations]) {
      try {
        callback();
      } catch (error) {
        errors.push(error);
      }
    }
    reportRuntimeErrors("Invalidation observer failed", errors);
  }

  function dispatchReload() {
    const errors: unknown[] = [];
    for (const callback of [...reloadListeners]) {
      try {
        callback();
      } catch (error) {
        errors.push(error);
      }
    }
    reportRuntimeErrors("Reload observer failed", errors);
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
    // A cleanup hook can explicitly re-add the module, but recursively deleting
    // the same ID would invoke the same cleanup contract without a base case.
    if (id && !code && isModuleCleanupActive(context, id)) return;
    // `acquireModuleLifecycle` installs its lock synchronously before its first
    // await, so a transform cannot slip between deletion intent and cleanup.
    const deletionLock = id && !code ? acquireModuleLifecycle(context, id) : undefined;
    if (id && deletionLock) markModuleRemoved(context, id);
    const generator = await _generator;
    const cleaned = stripSkippedCode(code);
    if (id) {
      if (!code) {
        const release = await deletionLock!;
        try {
          const moduleVersion = (moduleVersions.get(id) ?? 0) + 1;
          moduleVersions.set(id, moduleVersion);
          modules.delete(id);
          const changed = moduleTokens.delete(id);
          latestModuleExtractions.delete(id);
          if (moduleVersions.get(id) === moduleVersion) moduleVersions.delete(id);
          forgetModuleContent(context, id);
          forgetModuleOutput(context, id);
          forgetModuleSource(context, id);
          if (changed) {
            rebuildTokens();
            invalidate();
          }
          const cleanupErrors = await notifyModuleRemoved(generator.config.transformers ?? [], id);
          reportRuntimeErrors(`Module cleanup failed for "${id}"`, cleanupErrors);
        } finally {
          release();
        }
        return;
      }

      const operation = await beginModuleExtraction(context, id);
      try {
        if (wasModuleRemoved(context, id, operation.removalVersion)) return;
        const moduleVersion = (moduleVersions.get(id) ?? 0) + 1;
        moduleVersions.set(id, moduleVersion);
        const request = {};
        latestModuleExtractions.set(id, request);
        try {
          while (true) {
            const next = new Set<string>();
            const activeConfig = generator.config;
            try {
              await generator.applyExtractors(cleaned, id, next);
            } catch (error) {
              if (wasModuleRemoved(context, id, operation.removalVersion) || latestModuleExtractions.get(id) !== request) return;
              if (generator.config !== activeConfig) continue;
              throw error;
            }
            if (wasModuleRemoved(context, id, operation.removalVersion) || latestModuleExtractions.get(id) !== request) return;
            if (generator.config !== activeConfig) continue;
            modules.set(id, code);
            rememberModuleContent(context, id, code);
            if (sameSet(moduleTokens.get(id), next)) return;
            moduleTokens.set(id, next);
            rebuildTokens();
            invalidate();
            return;
          }
        } finally {
          if (latestModuleExtractions.get(id) === request) {
            latestModuleExtractions.delete(id);
            if (moduleVersions.get(id) === moduleVersion && !modules.has(id) && getModuleContent(context, id) == null && getModuleSource(context, id) == null) moduleVersions.delete(id);
          }
        }
      } finally {
        operation.finish();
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
    return filterWith(code, id, rollupFilter);
  }

  async function getConfig() {
    try {
      await ready;
    } catch (error) {
      if (!hasCommittedConfig) throw error;
    }
    return rawConfig;
  }

  async function flushTasks() {
    const errors: unknown[] = [];
    while (true) {
      const batch = [...tasks];
      if (!batch.length) break;
      const settled = await Promise.allSettled(batch);
      for (const task of batch) {
        const index = tasks.indexOf(task);
        if (index >= 0) tasks.splice(index, 1);
      }
      for (const result of settled) if (result.status === "rejected") errors.push(result.reason);
    }
    if (errors.length === 1) throw errors[0];
    if (errors.length > 1) throw new AggregateError(errors, "Failed to settle runtime tasks");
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
