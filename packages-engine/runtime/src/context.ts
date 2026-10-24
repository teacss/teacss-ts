import { dirname, resolve } from "node:path";
import process from "node:process";
import type { LoadConfigResult } from "@teacss/config";
import { getConfigSourcesFromError } from "@teacss/config";
import { copySourceDeclarations, createAcceptedConfigLoader, type SourceDeclarationSnapshot, sourceDeclarationStateOf, sourceDeclarationsOf, stageSourceDeclarations } from "@teacss/config/internal/source-scan";
import type { EngineMode, PreparedGeneratorConfig, SourceCodeTransformer, TeacssGenerator, TeacssPluginContext, UserConfig, UserConfigDefaults } from "@teacss/core";
import { BetterMap, CSS_PLACEHOLDER, createGenerator, escapeRegExp, IGNORE_COMMENT, INCLUDE_COMMENT, resolveEngineOption, toArray } from "@teacss/core";
import { createFilter } from "unplugin-utils";
import { usesDefaultExtractor } from "./default-extractor";
import { defaultPipelineExclude, defaultPipelineInclude } from "./defaults";
import { type ExtractionSnapshot, snapshotExtraction } from "./extractor-snapshot";
import { collectModuleCleanupErrors } from "./module-cleanup";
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
  markModuleCleanupMutation,
  markModuleRemoved,
  rememberModuleContent,
  rememberModuleOutput,
  wasModuleRemoved,
} from "./module-state";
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

interface StagedRuntimeModule extends RuntimeModuleSnapshot {
  extraction: ExtractionSnapshot | undefined;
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
  baseTokens: Set<string>;
  pendingAdds: Set<string>;
  pendingDeletes: Set<string>;
  stagedTokens: Set<string>;
  wasCanonical: boolean;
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
  // Tokens published by anonymous extraction (`ctx.extract(code)` with no
  // id). They have no owning module, so rebuilds — which reconstruct the set
  // from module ownership — must replay them as a persistent overlay;
  // otherwise the next unrelated module extraction silently drops them.
  // Direct `tokens.add(...)` mutations stay transient by contract.
  private readonly anonymousTokens = new Set<string>();

  get isCanonical(): boolean {
    return this.canonical;
  }

  override add(token: string): this {
    this.canonical = false;
    this.publication?.pendingDeletes.delete(token);
    this.publication?.pendingAdds.add(token);
    return super.add(token);
  }

  /** Anonymous-extraction publication: like `add`, but survives rebuilds. */
  addAnonymous(token: string): this {
    this.anonymousTokens.add(token);
    return this.add(token);
  }

  override clear(): void {
    this.canonical = false;
    this.anonymousTokens.clear();
    if (this.publication) {
      for (const token of super.values()) this.publication.pendingDeletes.add(token);
    }
    this.publication?.pendingAdds.clear();
    this.publication?.stagedTokens.clear();
    super.clear();
  }

  override delete(token: string): boolean {
    const deletedLive = super.delete(token);
    const deletedStaged = this.publication?.stagedTokens.delete(token) ?? false;
    const deleted = deletedLive || deletedStaged;
    if (deleted) {
      this.canonical = false;
      this.publication?.pendingDeletes.add(token);
    }
    this.anonymousTokens.delete(token);
    this.publication?.pendingAdds.delete(token);
    return deleted;
  }

  beginPublication(stagedTokens: Set<string>): RuntimeTokenPublication {
    if (this.publication) throw new Error("A runtime token publication is already active");
    const publication = {
      baseTokens: new Set(super.values()),
      pendingAdds: new Set<string>(),
      pendingDeletes: new Set<string>(),
      stagedTokens,
      wasCanonical: this.canonical,
    };
    this.publication = publication;
    for (const token of stagedTokens) super.add(token);
    return publication;
  }

  cancelPublication(publication: RuntimeTokenPublication): void {
    if (this.publication !== publication) return;
    this.publication = undefined;
    super.clear();
    for (const token of publication.baseTokens) super.add(token);
    for (const token of publication.pendingAdds) super.add(token);
    for (const token of publication.pendingDeletes) super.delete(token);
    this.canonical = publication.pendingAdds.size || publication.pendingDeletes.size ? false : publication.wasCanonical;
  }

  finishPublication(publication: RuntimeTokenPublication, moduleTokens: Iterable<Set<string>>, stagedTokens: Iterable<string>): void {
    if (this.publication !== publication) throw new Error("The runtime token publication is no longer active");
    const pendingAdds = publication.pendingAdds;
    const pendingDeletes = publication.pendingDeletes;
    this.publication = undefined;
    this.replaceOwned(moduleTokens);
    for (const token of stagedTokens) this.add(token);
    for (const token of pendingAdds) this.add(token);
    for (const token of pendingDeletes) this.delete(token);
  }

  appendOwned(tokens: Iterable<string>): void {
    for (const token of tokens) super.add(token);
  }

  replaceOwned(moduleTokens: Iterable<Set<string>>): void {
    const publication = this.publication;
    super.clear();
    for (const owned of moduleTokens) {
      for (const token of owned) {
        if (!publication?.pendingDeletes.has(token)) super.add(token);
      }
    }
    // Replay anonymous-extraction tokens: they have no owning module, so a
    // rebuild would otherwise silently drop them.
    for (const token of this.anonymousTokens) {
      if (!publication?.pendingDeletes.has(token)) super.add(token);
    }
    for (const token of publication?.stagedTokens ?? []) {
      if (!publication?.pendingDeletes.has(token)) super.add(token);
    }
    for (const token of publication?.pendingAdds ?? []) super.add(token);
    if (!publication) this.canonical = true;
  }
}

function appendErrors(target: unknown[], errors: Iterable<unknown>): void {
  for (const error of errors) target.push(error);
}

function sameRuntimeModuleSnapshot(current: RuntimeModuleSnapshot[], expected: RuntimeModuleSnapshot[]): boolean {
  if (current.length !== expected.length) return false;
  const currentById = new Map(current.map((module) => [module.id, module]));
  return expected.every((module) => {
    const latest = currentById.get(module.id);
    return latest != null && latest.code === module.code && latest.content === module.content && latest.source === module.source && latest.version === module.version;
  });
}

export function createContext<Config extends UserConfig<any> = UserConfig<any>>(configOrPath?: Config | string, defaults: UserConfigDefaults = {}, resolveConfigResult: (config: LoadConfigResult<Config>) => void = () => {}): TeacssPluginContext<Config> {
  let context: TeacssPluginContext<Config>;
  let root = process.cwd();
  let rawConfig = {} as Config;
  let configFileList: string[] = [];
  let generator: TeacssGenerator;
  // The engine depends on the loaded config (v02.9 §8.5), which does not exist yet. Start on an
  // empty TS generator, which never loads the native engine, and let each reload pick the engine
  // for its config, committing a new generator in place of the old one when it changes.
  let engineOption: EngineMode = "ts";
  let _generator = createGenerator(rawConfig, { ...defaults, engine: "ts" }).then((r) => {
    generator = r;
    return r;
  });
  /** Releases a facade generator's native engine; TypeScript generators hold none. */
  function disposeGenerator(owner: TeacssGenerator) {
    (owner as { dispose?: () => void }).dispose?.();
  }
  /** A reload committed a new config, or a new owner, since `config` was read from `owner`. */
  function isStale(owner: TeacssGenerator, config: TeacssGenerator["config"]): boolean {
    return owner !== generator || owner.config !== config;
  }
  async function generatorFor(config: Config): Promise<{ owner: TeacssGenerator; option: EngineMode }> {
    const option = resolveEngineOption(config, defaults);
    const owner = option === engineOption ? generator : await createGenerator({} as Config, { ...defaults, engine: option });
    return { owner, option };
  }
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

  const loadConfig = createAcceptedConfigLoader<Config>();

  let reloadVersion = 0;
  let reloadQueue: Promise<void> = Promise.resolve();
  let hasCommittedConfig = false;
  let activeTransformerContext: TransformerContextController<Config> | undefined;
  let ready: Promise<LoadConfigResult<Config>>;
  ready = scheduleReload();

  function createPipelineFilter(config: Pick<UserConfig, "content">, requestRoot: string, sources: readonly string[]) {
    let filterRoot = requestRoot;
    if (typeof configOrPath === "string") {
      const target = resolve(requestRoot, configOrPath);
      filterRoot = sources[0] && resolve(sources[0]) === target ? dirname(target) : target;
    }
    return config.content?.pipeline === false ? () => false : createFilter(config.content?.pipeline?.include || defaultPipelineInclude, config.content?.pipeline?.exclude || defaultPipelineExclude, { resolve: filterRoot });
  }

  function filterWith(code: string, id: string, pipelineFilter: (id: string) => boolean) {
    if (code.includes(IGNORE_COMMENT)) return false;
    return code.includes(INCLUDE_COMMENT) || code.includes(CSS_PLACEHOLDER) || pipelineFilter(id.replace(/[?#].*$/s, ""));
  }

  function reportRuntimeErrors(label: string, errors: readonly unknown[]) {
    if (!errors.length) return;
    try {
      console.error(`[@teacss/runtime] ${label}:`, new AggregateError(errors, label));
    } catch {
      // Logging failures must not interrupt module cleanup or committed state.
    }
  }

  function notifyModuleRemoved(transformers: readonly SourceCodeTransformer[], id: string, transformerContext: TeacssPluginContext = getTransformerContext(context), stagedLifecycleIds?: ReadonlySet<string>, stagedLifecycleMutations?: Set<string>, onStagedLifecycleMutation?: (id: string) => void) {
    return collectModuleCleanupErrors(transformers, id, transformerContext, context, stagedLifecycleIds, stagedLifecycleMutations, onStagedLifecycleMutation);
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

  async function extractCandidateTokens(prepared: PreparedGeneratorConfig, output: string, id: string, next: Set<string>): Promise<ExtractionSnapshot | undefined> {
    const candidateConfig = prepared.generator.config;
    const startedWithDefaultExtractor = usesDefaultExtractor(candidateConfig.extractors);
    const extraction = snapshotExtraction(candidateConfig);
    await prepared.generator.applyExtractors(stripSkippedCode(output), id, next);
    if (prepared.generator.config !== candidateConfig || !extraction(candidateConfig)) return;
    if (startedWithDefaultExtractor && usesDefaultExtractor(candidateConfig.extractors)) defaultTokenOutputs.set(next, output);
    return extraction;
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
          let extraction = canReuseTokens ? snapshotExtraction(prepared.generator.config) : undefined;
          if (included && !canReuseTokens) extraction = await extractCandidateTokens(prepared, output, id, next);
          return { code, content, extraction, id, included, next, output, source, version };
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
        if (error instanceof AggregateError) appendErrors(stagingErrors, error.errors);
        else stagingErrors.push(error);
      }
      if (!stagingErrors.length) {
        const staleExtractions = stagedModules.filter((module) => module.included && !module.extraction?.(prepared.generator.config));
        const settledReextractions = await Promise.allSettled([
          nextTransformerContext.revalidateExtractions(),
          ...staleExtractions.map(async (module) => {
            const next = new Set<string>();
            const extraction = await extractCandidateTokens(prepared, module.output, module.id, next);
            if (!extraction) throw new Error(`Candidate extractors changed while reextracting tracked module "${module.id}"`);
            module.next = next;
            module.extraction = extraction;
          }),
        ]);
        for (const settled of settledReextractions) {
          if (settled.status === "rejected") stagingErrors.push(settled.reason);
        }
      }
      if (stagingErrors.length === 1) throw stagingErrors[0];
      if (stagingErrors.length > 1) throw new AggregateError(stagingErrors, "Failed to stage modules during config reload");
      return { nextTransformerContext, stagedModules };
    } catch (error) {
      const stagedIds = new Set(snapshot.map(({ id }) => id));
      for (const id of nextTransformerContext.stagedExtractions.keys()) stagedIds.add(id);
      const cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], [...stagedIds], nextTransformerContext);
      if (cleanupErrors.length) throw new AggregateError([error, ...cleanupErrors], "Failed to stage runtime configuration");
      throw error;
    }
  }

  let activeDeclarations: SourceDeclarationSnapshot | undefined;

  function commitReloadCandidate(
    owner: TeacssGenerator,
    option: EngineMode,
    prepared: PreparedGeneratorConfig,
    result: LoadConfigResult<Config>,
    effectiveDeclarations: SourceDeclarationSnapshot | undefined,
    nextFilter: (id: unknown) => boolean,
    nextTransformerContext: TransformerContextController<Config>,
  ): { committed: false } | { committed: true; previousTransformerContext: TransformerContextController<Config> | undefined } {
    const previousTransformerContext = activeTransformerContext;
    const previousGenerator = generator;
    const restore = () => {
      generator = previousGenerator;
      previousTransformerContext?.activate();
      setTransformerContext(context, previousTransformerContext?.context);
    };
    try {
      previousTransformerContext?.deactivate();
      // `activate` binds the next context to `context.generator`, so a new owner goes live first.
      generator = owner;
      nextTransformerContext.activate();
      setTransformerContext(context, nextTransformerContext.context);
      if (!owner.commitConfig(prepared)) {
        restore();
        return { committed: false };
      }
      if (owner !== previousGenerator) {
        _generator = Promise.resolve(owner);
        engineOption = option;
        disposeGenerator(previousGenerator);
      }
      activeTransformerContext = nextTransformerContext;
      rawConfig = result.config;
      rollupFilter = nextFilter;
      hasCommittedConfig = true;
      activeDeclarations = effectiveDeclarations;
      sourceDeclarationStateOf(result)!.consumed = activeDeclarations;
      return { committed: true, previousTransformerContext };
    } catch (error) {
      restore();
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
    stagedLifecycleIds: ReadonlySet<string>,
    tokenPublication: RuntimeTokenPublication,
    releases: readonly (() => void)[],
  ): Promise<void> {
    const cleanupErrors: unknown[] = [];
    const stagedLifecycleMutations = new Set<string>();
    const refreshStagedCandidateTokens = () => {
      const stagedCandidateTokens = new Set(stagedTransformerTokens);
      for (const module of stagedModules) {
        if (!module.included || stagedLifecycleMutations.has(module.id)) continue;
        for (const token of module.next) stagedCandidateTokens.add(token);
      }
      for (const module of stagedTransformerModules) {
        if (!module.code || stagedLifecycleMutations.has(module.id)) continue;
        for (const token of module.next) stagedCandidateTokens.add(token);
      }
      tokenPublication.stagedTokens.clear();
      for (const token of stagedCandidateTokens) tokenPublication.stagedTokens.add(token);
      tokens.replaceOwned(moduleTokens.values());
    };
    try {
      const retainedTransformers = new Set(toArray(prepared.config.transformers ?? []));
      const removedTransformers = previousTransformers.filter((transformer) => !retainedTransformers.has(transformer));
      for (const module of stagedModules) {
        const transformers = stagedRemovedIds.has(module.id) || !module.included || module.source != null ? previousTransformers : removedTransformers;
        if (!transformers.length) continue;
        appendErrors(cleanupErrors, await notifyModuleRemoved(transformers, module.id, previousTransformerContext?.context ?? context, stagedLifecycleIds, stagedLifecycleMutations, refreshStagedCandidateTokens));
      }

      for (const module of stagedModules) {
        if (stagedLifecycleMutations.has(module.id)) continue;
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
        if (stagedLifecycleMutations.has(module.id)) continue;
        if (!module.code) {
          markModuleRemoved(context, module.id);
          clearTrackedModuleState(module.id);
          appendErrors(cleanupErrors, await notifyModuleRemoved(prepared.config.transformers ?? [], module.id, nextTransformerContext.context, stagedLifecycleIds, stagedLifecycleMutations, refreshStagedCandidateTokens));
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
    let result: LoadConfigResult<Config>;
    const request = loadConfig(requestRoot, configOrPath, defaults);
    try {
      result = await request;
    } catch (error) {
      if (version === reloadVersion) {
        configFileList = getConfigSourcesFromError(error);
        copySourceDeclarations(context, request);
        stageSourceDeclarations(context, activeDeclarations);
      }
      throw error;
    }
    if (version !== reloadVersion) return result;

    const loaded = result;
    result = copySourceDeclarations({ ...loaded }, loaded);
    const effectiveDeclarations = sourceDeclarationsOf(result);
    stageSourceDeclarations(result, activeDeclarations);
    configFileList = result.sources;
    copySourceDeclarations(context, result);
    resolveConfigResult(result);

    const previousTransformers = [...toArray(generator.config.transformers ?? [])];
    const { owner, option } = await generatorFor(result.config);

    try {
      while (version === reloadVersion) {
        const prepared = await owner.prepareConfig(result.config);
        if (version !== reloadVersion) return result;
        const nextFilter = createPipelineFilter(prepared.config, requestRoot, result.sources);
        const stagingFilter = (code: string, id: string) => filterWith(code, id, nextFilter);
        const snapshot = snapshotTrackedModules();
        const { nextTransformerContext, stagedModules } = await stageReloadCandidate(prepared, result, stagingFilter, snapshot);

        const stagedTransformerModules = Array.from(nextTransformerContext.stagedExtractions, ([id, { code, tokens: next }]) => ({ code, id, next: new Set(next) }));
        const stagedLifecycleIds = Array.from(new Set([...stagedModules.map(({ id }) => id), ...stagedTransformerModules.map(({ id }) => id)]));
        const stagedLifecycleSet = new Set(stagedLifecycleIds);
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
        const stagedCandidateTokens = new Set(stagedTransformerTokens);
        for (const module of stagedModules) {
          if (!module.included) continue;
          for (const token of module.next) stagedCandidateTokens.add(token);
        }
        for (const module of stagedTransformerModules) {
          if (!module.code) continue;
          for (const token of module.next) stagedCandidateTokens.add(token);
        }
        const tokenPublication = tokens.beginPublication(stagedCandidateTokens);
        let commit: ReturnType<typeof commitReloadCandidate>;
        try {
          commit = commitReloadCandidate(owner, option, prepared, result, effectiveDeclarations, nextFilter, nextTransformerContext);
        } catch (error) {
          tokens.cancelPublication(tokenPublication);
          let cleanupErrors: unknown[];
          try {
            cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], stagedLifecycleIds, nextTransformerContext, stagedLifecycleSet);
          } finally {
            for (const release of releases) release();
          }
          if (cleanupErrors.length) throw new AggregateError([error, ...cleanupErrors], "Failed to commit runtime configuration");
          throw error;
        }
        if (!commit.committed) {
          tokens.cancelPublication(tokenPublication);
          try {
            const cleanupErrors = await discardStagedTransformers(prepared.config.transformers ?? [], stagedLifecycleIds, nextTransformerContext, stagedLifecycleSet);
            reportRuntimeErrors("Uncommitted configuration cleanup failed", cleanupErrors);
          } finally {
            for (const release of releases) release();
          }
          return result;
        }

        loadConfig.accept(loaded, result);
        await publishReloadCandidate(prepared, nextTransformerContext, commit.previousTransformerContext, previousTransformers, stagedModules, stagedTransformerModules, stagedTransformerTokens, stagedRemovedIds, stagedLifecycleSet, tokenPublication, releases);

        return result;
      }

      return result;
    } finally {
      // A new owner that was rejected, threw, or lost to a newer reload never went live.
      if (owner !== generator) disposeGenerator(owner);
    }
  }

  async function discardStagedTransformers(transformers: readonly SourceCodeTransformer[], ids: string[], transformerContext: TransformerContextController<Config>, stagedLifecycleIds?: ReadonlySet<string>) {
    const errors: unknown[] = [];
    try {
      for (const id of ids) {
        appendErrors(errors, await notifyModuleRemoved(transformers, id, transformerContext.context, stagedLifecycleIds));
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

  function dispatchObservers(listeners: Set<() => void>, label: string) {
    const errors: unknown[] = [];
    for (const callback of [...listeners]) {
      try {
        const result = callback() as unknown;
        if (result != null) void new Promise((resolve) => resolve(result)).catch((error) => reportRuntimeErrors(label, [error]));
      } catch (error) {
        errors.push(error);
      }
    }
    reportRuntimeErrors(label, errors);
  }

  function invalidate() {
    dispatchObservers(invalidations, "Invalidation observer failed");
  }

  function dispatchReload() {
    dispatchObservers(reloadListeners, "Reload observer failed");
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
    if (id && deletionLock) {
      markModuleCleanupMutation(context, id);
      markModuleRemoved(context, id);
    }
    await _generator;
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
            const owner = generator;
            const activeConfig = owner.config;
            const startedWithDefaultExtractor = usesDefaultExtractor(activeConfig.extractors);
            try {
              await owner.applyExtractors(cleaned, id, next);
            } catch (error) {
              if (wasModuleRemoved(context, id, operation.removalVersion) || latestModuleExtractions.get(id) !== request) return;
              if (isStale(owner, activeConfig)) continue;
              throw error;
            }
            if (wasModuleRemoved(context, id, operation.removalVersion) || latestModuleExtractions.get(id) !== request) return;
            if (isStale(owner, activeConfig)) continue;
            markModuleCleanupMutation(context, id);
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
    const owner = generator;
    const activeConfig = owner.config;
    const next = new AddedTokenSet(tokens);
    try {
      await owner.applyExtractors(cleaned, id, next);
    } catch (error) {
      if (isStale(owner, activeConfig)) return;
      throw error;
    }
    if (isStale(owner, activeConfig)) return;

    const before = tokens.size;
    for (const token of next.added) {
      if (next.has(token)) tokens.addAnonymous(token);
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
    const RESOLVED_ID_WITH_QUERY_RE = new RegExp(`^[^?#]*[/\\\\]${escapedPrefix}(_[^/\\\\?#]*?)?\\.css(\\?.*)?$`, "s");
    const RESOLVED_ID_RE = new RegExp(`^[^?#]*[/\\\\]${escapedPrefix}(?:_([^/\\\\?#]*?))?\\.css$`);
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
