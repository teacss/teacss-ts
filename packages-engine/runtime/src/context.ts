import process from "node:process";
import type { LoadConfigResult, LoadConfigSource } from "@teacss/config";
import { createRecoveryConfigLoader } from "@teacss/config";
import type { Extractor, PreparedGeneratorConfig, SourceCodeTransformer, TeacssGenerator, TeacssPluginContext, UserConfig, UserConfigDefaults } from "@teacss/core";
import { BetterMap, CSS_PLACEHOLDER, createGenerator, escapeRegExp, extractorSplit, IGNORE_COMMENT, INCLUDE_COMMENT } from "@teacss/core";
import { createFilter } from "unplugin-utils";
import { defaultPipelineExclude, defaultPipelineInclude } from "./defaults";
import { collectModuleCleanupErrors } from "./module-cleanup";
import { acquireModuleLifecycle, beginModuleExtraction, forgetModuleContent, forgetModuleOutput, forgetModuleSource, getModuleContent, getModuleContents, getModuleSource, getModuleSources, isModuleCleanupActive, markModuleRemoved, rememberModuleContent, rememberModuleOutput, wasModuleRemoved } from "./module-state";
import { stripSkippedCode } from "./skip-code";
import { drainTaskQueue } from "./task-queue";
import { createTransformerContext, getTransformerContext, setTransformerContext, type TransformerContextController } from "./transformer-context";
import { replayTransformerPipeline } from "./transformers";

interface RuntimeModuleSnapshot {
  code: string | undefined;
  content: string | undefined;
  id: string;
  source: string | undefined;
  version: number;
}

type ExtractorSnapshot = ReadonlyArray<readonly [Extractor, Extractor["extract"]]>;

interface StagedRuntimeModule extends RuntimeModuleSnapshot {
  extractors: ExtractorSnapshot | undefined;
  included: boolean;
  next: Set<string>;
  output: string;
}

interface StagedTransformerModule {
  code: string;
  id: string;
  next: Set<string>;
}

interface RuntimeTokenPublication {
  pendingAdds: Set<string>;
}

const defaultExtractor = extractorSplit.extract;

function usesDefaultExtractor(extractors: readonly Extractor[]): boolean {
  return extractorSplit.extract === defaultExtractor && extractors.length === 1 && extractors[0] === extractorSplit;
}

function snapshotExtractors(extractors: readonly Extractor[]): ExtractorSnapshot {
  return extractors.map((extractor) => [extractor, extractor.extract] as const);
}

function matchesExtractorSnapshot(snapshot: ExtractorSnapshot | undefined, extractors: readonly Extractor[]): boolean {
  return snapshot !== undefined && snapshot.length === extractors.length && snapshot.every(([extractor, extract], index) => extractor === extractors[index] && extract === extractor.extract);
}

class AddedTokenSet extends Set<string> {
  readonly added = new Set<string>();

  constructor(tokens: Iterable<string>) {
    super();
    for (const token of tokens) super.add(token);
  }

  override add(token: string): this {
    this.added.add(token);
    return super.add(token);
  }
}

class RuntimeTokenSet extends Set<string> {
  private canonical = true;
  private publication: RuntimeTokenPublication | undefined;

  get isCanonical(): boolean {
    return this.canonical;
  }

  override add(token: string): this {
    this.canonical = false;
    this.publication?.pendingAdds.add(token);
    return super.add(token);
  }

  override clear(): void {
    this.canonical = false;
    this.publication?.pendingAdds.clear();
    super.clear();
  }

  override delete(token: string): boolean {
    const deleted = super.delete(token);
    if (deleted) this.canonical = false;
    this.publication?.pendingAdds.delete(token);
    return deleted;
  }

  beginPublication(): RuntimeTokenPublication {
    if (this.publication) throw new Error("A runtime token publication is already active");
    const publication = { pendingAdds: new Set<string>() };
    this.publication = publication;
    return publication;
  }

  cancelPublication(publication: RuntimeTokenPublication): void {
    if (this.publication === publication) this.publication = undefined;
  }

  finishPublication(publication: RuntimeTokenPublication, moduleTokens: Iterable<Set<string>>, stagedTokens: Iterable<string>): void {
    if (this.publication !== publication) throw new Error("The runtime token publication is no longer active");
    const pendingAdds = publication.pendingAdds;
    this.publication = undefined;
    this.replaceOwned(moduleTokens);
    for (const token of stagedTokens) this.add(token);
    for (const token of pendingAdds) this.add(token);
  }

  appendOwned(tokens: Iterable<string>): void {
    for (const token of tokens) super.add(token);
  }

  replaceOwned(moduleTokens: Iterable<Set<string>>): void {
    this.publication?.pendingAdds.clear();
    super.clear();
    for (const owned of moduleTokens) {
      for (const token of owned) super.add(token);
    }
    this.canonical = true;
  }
}

function sameRuntimeModuleSnapshot(current: RuntimeModuleSnapshot[], expected: RuntimeModuleSnapshot[]): boolean {
  if (current.length !== expected.length) return false;
  const currentById = new Map(current.map((module) => [module.id, module]));
  return expected.every((module) => {
    const latest = currentById.get(module.id);
    return latest != null && latest.code === module.code && latest.content === module.content && latest.source === module.source && latest.version === module.version;
  });
}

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

  const invalidations = new Set<() => void>();
  const reloadListeners = new Set<() => void>();

  const modules = new BetterMap<string, string>();
  const moduleTokens = new BetterMap<string, Set<string>>();
  const defaultTokenOutputs = new WeakMap<Set<string>, string>();
  const moduleVersions = new Map<string, number>();
  // Request identity prevents slower extraction work from overwriting a newer
  // update (or restoring a module that has since been removed).
  const latestModuleExtractions = new Map<string, object>();
  const tokens = new RuntimeTokenSet();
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

  function notifyModuleRemoved(transformers: readonly SourceCodeTransformer[], id: string, transformerContext: TeacssPluginContext = getTransformerContext(context)) {
    return collectModuleCleanupErrors(transformers, id, transformerContext, context);
  }

  function clearTrackedModuleState(id: string): boolean {
    const moduleVersion = (moduleVersions.get(id) ?? 0) + 1;
    moduleVersions.set(id, moduleVersion);
    modules.delete(id);
    const tokensChanged = moduleTokens.delete(id);
    latestModuleExtractions.delete(id);
    forgetModuleContent(context, id);
    forgetModuleOutput(context, id);
    forgetModuleSource(context, id);
    if (moduleVersions.get(id) === moduleVersion) moduleVersions.delete(id);
    return tokensChanged;
  }

  function trackedModuleIds(): Set<string> {
    return new Set([...modules.keys(), ...Array.from(getModuleSources(context), ([id]) => id), ...Array.from(getModuleContents(context), ([id]) => id)]);
  }

  function snapshotTrackedModules(): RuntimeModuleSnapshot[] {
    return Array.from(trackedModuleIds(), (id) => ({
      code: modules.get(id),
      content: getModuleContent(context, id),
      id,
      source: getModuleSource(context, id),
      version: moduleVersions.get(id) ?? 0,
    }));
  }

  async function stageReloadCandidate(prepared: PreparedGeneratorConfig, result: LoadConfigResult<Config>, stagingFilter: (code: string, id: string) => boolean, snapshot: RuntimeModuleSnapshot[]) {
    const includedByIndex = snapshot.map(({ code, content, id, source }) => {
      const input = source ?? content ?? code;
      return input != null && stagingFilter(input, id);
    });
    const nextTransformerContext = createTransformerContext(
      context,
      prepared,
      result,
      stagingFilter,
      snapshot.flatMap(({ code, content, id, source }, index): Array<readonly [string, string]> => {
        const input = source ?? content ?? code;
        return input != null && includedByIndex[index] ? [[id, code ?? content ?? input]] : [];
      }),
    );

    try {
      const settledModules = await Promise.allSettled(
        snapshot.map(async ({ code, content, id, source, version }, index): Promise<StagedRuntimeModule> => {
          const input = source ?? content ?? code;
          if (input == null) throw new Error(`Missing source for tracked module "${id}"`);
          const included = includedByIndex[index]!;
          const previousOutput = code ?? content ?? input;
          let output = previousOutput;
          if (source != null) {
            const transformed = await replayTransformerPipeline(nextTransformerContext.context, source, id);
            output = transformed?.code ?? source;
          }
          const previousTokens = moduleTokens.get(id);
          const canReuseTokens = included && previousTokens !== undefined && defaultTokenOutputs.get(previousTokens) === output && usesDefaultExtractor(prepared.generator.config.extractors);
          const next = canReuseTokens ? previousTokens : new Set<string>();
          let extractors = canReuseTokens ? snapshotExtractors(prepared.generator.config.extractors) : undefined;
          if (included && !canReuseTokens) {
            const candidateConfig = prepared.generator.config;
            const startedWithDefaultExtractor = usesDefaultExtractor(candidateConfig.extractors);
            const candidateExtractors = snapshotExtractors(candidateConfig.extractors);
            await prepared.generator.applyExtractors(stripSkippedCode(output), id, next);
            if (prepared.generator.config === candidateConfig && matchesExtractorSnapshot(candidateExtractors, candidateConfig.extractors)) {
              extractors = candidateExtractors;
              if (startedWithDefaultExtractor && usesDefaultExtractor(candidateConfig.extractors)) defaultTokenOutputs.set(next, output);
            }
          }
          return { code, content, extractors, id, included, next, output, source, version };
        }),
      );
      const stagedModules: StagedRuntimeModule[] = [];
      const stagingErrors: unknown[] = [];
      for (const settled of settledModules) {
        if (settled.status === "fulfilled") stagedModules.push(settled.value);
        else stagingErrors.push(settled.reason);
      }
      try {
        await nextTransformerContext.context.flushTasks();
      } catch (error) {
        if (error instanceof AggregateError) stagingErrors.push(...error.errors);
        else stagingErrors.push(error);
      }
      if (!stagingErrors.length) {
        const staleExtractions = stagedModules.filter((module) => module.included && !matchesExtractorSnapshot(module.extractors, prepared.generator.config.extractors));
        const settledReextractions = await Promise.allSettled(
          staleExtractions.map(async (module) => {
            const next = new Set<string>();
            const candidateConfig = prepared.generator.config;
            const startedWithDefaultExtractor = usesDefaultExtractor(candidateConfig.extractors);
            const candidateExtractors = snapshotExtractors(candidateConfig.extractors);
            await prepared.generator.applyExtractors(stripSkippedCode(module.output), module.id, next);
            if (prepared.generator.config !== candidateConfig || !matchesExtractorSnapshot(candidateExtractors, candidateConfig.extractors)) {
              throw new Error(`Candidate extractors changed while reextracting tracked module "${module.id}"`);
            }
            module.next = next;
            module.extractors = candidateExtractors;
            if (prepared.generator.config === candidateConfig && startedWithDefaultExtractor && usesDefaultExtractor(candidateConfig.extractors)) defaultTokenOutputs.set(next, module.output);
          }),
        );
        for (const settled of settledReextractions) {
          if (settled.status === "rejected") stagingErrors.push(settled.reason);
        }
      }
      if (stagingErrors.length === 1) throw stagingErrors[0];
      if (stagingErrors.length > 1) throw new AggregateError(stagingErrors, "Failed to stage modules during config reload");
      return { nextTransformerContext, stagedModules };
    } catch (error) {
      const cleanupErrors = await discardStagedTransformers(
        prepared.config.transformers ?? [],
        snapshot.map(({ id }) => id),
        nextTransformerContext,
      );
      if (cleanupErrors.length) throw new AggregateError([error, ...cleanupErrors], "Failed to stage runtime configuration");
      throw error;
    }
  }

  function commitReloadCandidate(
    prepared: PreparedGeneratorConfig,
    result: LoadConfigResult<Config>,
    nextFilter: (id: unknown) => boolean,
    nextTransformerContext: TransformerContextController<Config>,
  ): { committed: false } | { committed: true; previousTransformerContext: TransformerContextController<Config> | undefined } {
    const previousTransformerContext = activeTransformerContext;
    try {
      previousTransformerContext?.deactivate();
      nextTransformerContext.activate();
      setTransformerContext(context, nextTransformerContext.context);
      if (!generator.commitConfig(prepared)) {
        previousTransformerContext?.activate();
        setTransformerContext(context, previousTransformerContext?.context);
        return { committed: false };
      }
      activeTransformerContext = nextTransformerContext;
      rawConfig = result.config;
      rollupFilter = nextFilter;
      hasCommittedConfig = true;
      return { committed: true, previousTransformerContext };
    } catch (error) {
      previousTransformerContext?.activate();
      setTransformerContext(context, previousTransformerContext?.context);
      throw error;
    }
  }

  async function publishReloadCandidate(
    prepared: PreparedGeneratorConfig,
    nextTransformerContext: TransformerContextController<Config>,
    previousTransformerContext: TransformerContextController<Config> | undefined,
    previousTransformers: SourceCodeTransformer[],
    stagedModules: StagedRuntimeModule[],
    stagedTransformerModules: StagedTransformerModule[],
    stagedTransformerTokens: Set<string>,
    stagedRemovedIds: Set<string>,
    tokenPublication: RuntimeTokenPublication,
    releases: readonly (() => void)[],
  ): Promise<void> {
    const cleanupErrors: unknown[] = [];
    try {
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
          clearTrackedModuleState(module.id);
          cleanupErrors.push(...(await notifyModuleRemoved(prepared.config.transformers ?? [], module.id, nextTransformerContext.context)));
          continue;
        }
        modules.set(module.id, module.code);
        moduleTokens.set(module.id, module.next);
        rememberModuleContent(context, module.id, module.code);
      }

      tokens.finishPublication(tokenPublication, moduleTokens.values(), stagedTransformerTokens);
      invalidate();
      dispatchReload();
    } finally {
      tokens.cancelPublication(tokenPublication);
      previousTransformerContext?.detach();
      for (const release of releases) release();
    }
    reportRuntimeErrors("Post-commit module cleanup failed", cleanupErrors);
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

    const previousTransformers = [...(generator.config.transformers ?? [])];

    while (version === reloadVersion) {
      const prepared = await generator.prepareConfig(result.config);
      if (version !== reloadVersion) return result;
      const nextFilter = createPipelineFilter(prepared.config, requestRoot);
      const stagingFilter = (code: string, id: string) => filterWith(code, id, nextFilter);
      const snapshot = snapshotTrackedModules();
      const { nextTransformerContext, stagedModules } = await stageReloadCandidate(prepared, result, stagingFilter, snapshot);

      const stagedTransformerModules = Array.from(nextTransformerContext.stagedExtractions, ([id, { code, tokens: next }]) => ({ code, id, next: new Set(next) }));
      const stagedLifecycleIds = Array.from(new Set([...stagedModules.map(({ id }) => id), ...stagedTransformerModules.map(({ id }) => id)]));
      const stagedRemovedIds = new Set(stagedTransformerModules.filter(({ code }) => !code).map(({ id }) => id));

      if (version !== reloadVersion) {
        const cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], stagedLifecycleIds, nextTransformerContext);
        reportRuntimeErrors("Superseded configuration cleanup failed", cleanupErrors);
        return result;
      }

      const releases = await Promise.all(stagedLifecycleIds.map((id) => acquireModuleLifecycle(context, id)));
      const stable = version === reloadVersion && sameRuntimeModuleSnapshot(snapshotTrackedModules(), stagedModules);

      if (!stable) {
        for (const release of releases) release();
        const cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], stagedLifecycleIds, nextTransformerContext);
        if (cleanupErrors.length) throw new AggregateError(cleanupErrors, "Failed to discard unstable runtime configuration");
        continue;
      }

      const stagedTransformerTokens = new Set(nextTransformerContext.stagedTokens);
      const tokenPublication = tokens.beginPublication();
      let commit: ReturnType<typeof commitReloadCandidate>;
      try {
        commit = commitReloadCandidate(prepared, result, nextFilter, nextTransformerContext);
      } catch (error) {
        tokens.cancelPublication(tokenPublication);
        let cleanupErrors: unknown[];
        try {
          cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], stagedLifecycleIds, nextTransformerContext);
        } finally {
          for (const release of releases) release();
        }
        if (cleanupErrors.length) throw new AggregateError([error, ...cleanupErrors], "Failed to commit runtime configuration");
        throw error;
      }
      if (!commit.committed) {
        tokens.cancelPublication(tokenPublication);
        try {
          const cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], stagedLifecycleIds, nextTransformerContext);
          reportRuntimeErrors("Uncommitted configuration cleanup failed", cleanupErrors);
        } finally {
          for (const release of releases) release();
        }
        return result;
      }

      await publishReloadCandidate(prepared, nextTransformerContext, commit.previousTransformerContext, previousTransformers, stagedModules, stagedTransformerModules, stagedTransformerTokens, stagedRemovedIds, tokenPublication, releases);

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

  function subscribe(listeners: Set<() => void>, fn: () => void) {
    const listener = () => fn();
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function rebuildTokens() {
    tokens.replaceOwned(moduleTokens.values());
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
          const changed = clearTrackedModuleState(id);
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
            const startedWithDefaultExtractor = usesDefaultExtractor(activeConfig.extractors);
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
            const previous = moduleTokens.get(id);
            const reusableDefaultExtraction = startedWithDefaultExtractor && usesDefaultExtractor(activeConfig.extractors);
            if (sameSet(previous, next)) {
              if (reusableDefaultExtraction) defaultTokenOutputs.set(previous!, code);
              else defaultTokenOutputs.delete(previous!);
              return;
            }
            if (reusableDefaultExtraction) defaultTokenOutputs.set(next, code);
            moduleTokens.set(id, next);
            if (previous || !tokens.isCanonical) rebuildTokens();
            else tokens.appendOwned(next);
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
    const next = new AddedTokenSet(tokens);
    await generator.applyExtractors(cleaned, id, next);
    if (generator.config !== activeConfig) return;

    const before = tokens.size;
    for (const token of next.added) {
      if (next.has(token)) tokens.add(token);
    }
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

  function flushTasks() {
    return drainTaskQueue(tasks, "Failed to settle runtime tasks");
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
