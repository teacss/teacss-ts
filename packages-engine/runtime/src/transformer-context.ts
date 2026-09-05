import type { LoadConfigResult } from "@teacss/config";
import type { PreparedGeneratorConfig, TeacssGenerator, TeacssPluginContext, UserConfig } from "@teacss/core";
import { BetterMap } from "@teacss/core";
import { type ExtractionSnapshot, snapshotExtraction } from "./extractor-snapshot";
import { stripSkippedCode } from "./skip-code";
import { drainTaskQueue } from "./task-queue";

interface StagedSourceExtraction {
  code: string;
  extraction: ExtractionSnapshot | undefined;
  id: string | undefined;
}

interface StagedExtraction extends StagedSourceExtraction {
  tokens: Set<string>;
}

interface SwitchableSetLike<T> {
  readonly size: number;
  has(value: T): boolean;
  keys(): IterableIterator<T>;
}

class SwitchableSet<T> extends Set<T> {
  constructor(protected target: Set<T>) {
    super();
  }

  use(target: Set<T>) {
    this.target = target;
  }

  override get size() {
    return this.target.size;
  }

  override add(value: T) {
    this.target.add(value);
    return this;
  }

  override clear() {
    this.target.clear();
  }

  override delete(value: T) {
    return this.target.delete(value);
  }

  override entries() {
    return this.target.entries();
  }

  override forEach(callback: (value: T, value2: T, set: Set<T>) => void, thisArg?: unknown) {
    this.target.forEach(typeof callback === "function" ? (value, value2) => Reflect.apply(callback, thisArg, [value, value2, this]) : callback);
  }

  override has(value: T) {
    return this.target.has(value);
  }

  override keys() {
    return this.target.keys();
  }

  override values() {
    return this.target.values();
  }

  override [Symbol.iterator]() {
    return this.target[Symbol.iterator]();
  }

  union<U>(other: SwitchableSetLike<U>): Set<T | U> {
    return (new Set(this) as any).union(other);
  }

  intersection<U>(other: SwitchableSetLike<U>): Set<T & U> {
    return (new Set(this) as any).intersection(other);
  }

  difference<U>(other: SwitchableSetLike<U>): Set<T> {
    return (new Set(this) as any).difference(other);
  }

  symmetricDifference<U>(other: SwitchableSetLike<U>): Set<T | U> {
    return (new Set(this) as any).symmetricDifference(other);
  }

  isSubsetOf(other: SwitchableSetLike<unknown>): boolean {
    return (new Set(this) as any).isSubsetOf(other);
  }

  isSupersetOf(other: SwitchableSetLike<unknown>): boolean {
    return (new Set(this) as any).isSupersetOf(other);
  }

  isDisjointFrom(other: SwitchableSetLike<unknown>): boolean {
    return (new Set(this) as any).isDisjointFrom(other);
  }
}

type StagedTokenAction = { extraction: StagedSourceExtraction; type: "extract" } | { token: string; type: "add" } | { token: string; type: "delete" } | { type: "clear" };

class StagedTokenSet extends SwitchableSet<string> {
  private anonymousExtractions = 0;
  private interleavedAnonymousOperations = false;
  private recording = true;
  private readonly actions: StagedTokenAction[] = [];

  beginAnonymousExtraction() {
    if (this.anonymousExtractions > 0) this.interleavedAnonymousOperations = true;
    this.anonymousExtractions++;
  }

  endAnonymousExtraction() {
    this.anonymousExtractions--;
  }

  hasInterleavedAnonymousOperations() {
    return this.interleavedAnonymousOperations;
  }

  private recordInterleavedMutation() {
    if (this.anonymousExtractions > 0) this.interleavedAnonymousOperations = true;
  }

  override use(target: Set<string>) {
    this.recording = false;
    super.use(target);
  }

  override add(token: string) {
    if (this.recording) {
      this.recordInterleavedMutation();
      this.actions.push({ token, type: "add" });
    }
    return super.add(token);
  }

  override clear() {
    if (this.recording) {
      this.recordInterleavedMutation();
      this.actions.push({ type: "clear" });
    }
    super.clear();
  }

  override delete(token: string) {
    if (this.recording) {
      this.recordInterleavedMutation();
      this.actions.push({ token, type: "delete" });
    }
    return super.delete(token);
  }

  recordExtraction(extraction: StagedSourceExtraction) {
    this.actions.push({ extraction, type: "extract" });
  }

  async rebuildStagedTokens(applyExtraction: (extraction: StagedSourceExtraction, tokens: Set<string>) => Promise<void>) {
    const rebuilt = new Set<string>();
    for (const action of this.actions) {
      if (action.type === "add") rebuilt.add(action.token);
      else if (action.type === "delete") rebuilt.delete(action.token);
      else if (action.type === "clear") rebuilt.clear();
      else await applyExtraction(action.extraction, rebuilt);
    }
    this.target.clear();
    for (const token of rebuilt) this.target.add(token);
  }
}

class SwitchableMap<K, V> extends BetterMap<K, V> {
  constructor(private target: Map<K, V>) {
    super();
  }

  use(target: Map<K, V>) {
    this.target = target;
  }

  override get size() {
    return this.target.size;
  }

  override clear() {
    this.target.clear();
  }

  override delete(key: K) {
    return this.target.delete(key);
  }

  override entries() {
    return this.target.entries();
  }

  override forEach(callback: (value: V, key: K, map: Map<K, V>) => void, thisArg?: unknown) {
    this.target.forEach(typeof callback === "function" ? (value, key) => Reflect.apply(callback, thisArg, [value, key, this]) : callback);
  }

  override get(key: K) {
    return this.target.get(key);
  }

  getOrInsert(key: K, defaultValue: V): V {
    return this.getFallback(key, defaultValue);
  }

  getOrInsertComputed(key: K, callback: (key: K) => V): V {
    if (typeof callback !== "function") throw new TypeError("Map callback must be callable");
    if (this.has(key)) return this.get(key)!;
    const value = callback((key as unknown) === 0 ? (0 as K) : key);
    this.set(key, value);
    return value;
  }

  override has(key: K) {
    return this.target.has(key);
  }

  override keys() {
    return this.target.keys();
  }

  override set(key: K, value: V) {
    this.target.set(key, value);
    return this;
  }

  override values() {
    return this.target.values();
  }

  override [Symbol.iterator]() {
    return this.target[Symbol.iterator]();
  }
}

export interface TransformerContextController<Config extends UserConfig = UserConfig> {
  readonly context: TeacssPluginContext<Config>;
  readonly stagedExtractions: ReadonlyMap<string, { code: string; tokens: ReadonlySet<string> }>;
  readonly stagedTokens: ReadonlySet<string>;
  activate(): void;
  deactivate(): void;
  detach(): void;
  revalidateExtractions(): Promise<void>;
}

const activeTransformerContexts = new WeakMap<TeacssPluginContext, TeacssPluginContext>();

export function getTransformerContext(context: TeacssPluginContext): TeacssPluginContext {
  return activeTransformerContexts.get(context) ?? context;
}

export function setTransformerContext(context: TeacssPluginContext, transformerContext?: TeacssPluginContext) {
  if (transformerContext) activeTransformerContexts.set(context, transformerContext);
  else activeTransformerContexts.delete(context);
}

export function createTransformerContext<Config extends UserConfig>(
  liveContext: TeacssPluginContext<Config>,
  prepared: PreparedGeneratorConfig,
  result: LoadConfigResult<Config>,
  pipelineFilter: (code: string, id: string) => boolean,
  initialModules: Iterable<readonly [string, string]>,
): TransformerContextController<Config> {
  type Mode = "active" | "detached" | "staging";
  let mode: Mode = "staging";
  let disposed = false;
  let generatorTarget = prepared.generator;
  const candidateGenerator = prepared.generator;
  const stagedTokens = new Set<string>();
  const stagedModules = new BetterMap<string, string>(initialModules);
  const stagedExtractions = new Map<string, StagedExtraction>();
  const stagedAnonymousExtractions: StagedSourceExtraction[] = [];
  const stagedExtractionRequests = new Map<string, object>();
  const stagedAffectedModules = new Set<string>();
  const stagedTasks: Promise<unknown>[] = [];
  const tokens = new StagedTokenSet(stagedTokens);
  const modules = new SwitchableMap(stagedModules);
  const affectedModules = new SwitchableSet(stagedAffectedModules);
  const generatorCache = new SwitchableMap(candidateGenerator.cache);
  const generatorBlocked = new SwitchableSet(candidateGenerator.blocked);
  const generatorParentOrders = new SwitchableMap(candidateGenerator.parentOrders);
  const generatorActivatedRules = new SwitchableSet(candidateGenerator.activatedRules);
  type LifecycleSubscription = { active: boolean; dispose?: () => void; listener: () => void; type: "invalidate" | "reload" };
  const subscriptions = new Set<LifecycleSubscription>();

  function attachSubscription(subscription: LifecycleSubscription) {
    if (!subscription.active || subscription.dispose) return;
    subscription.dispose = subscription.type === "invalidate" ? liveContext.onInvalidate(subscription.listener) : liveContext.onReload(subscription.listener);
  }

  function subscribe(type: "invalidate" | "reload", listener: () => void) {
    if (disposed || mode === "detached") return () => {};
    const subscription: LifecycleSubscription = { active: true, listener, type };
    subscriptions.add(subscription);
    if (mode === "active") attachSubscription(subscription);
    return () => {
      if (!subscription.active) return;
      subscription.active = false;
      subscription.dispose?.();
      subscription.dispose = undefined;
      subscriptions.delete(subscription);
    };
  }

  const generator = new Proxy(candidateGenerator, {
    get(_target, property) {
      if (property === "cache") return generatorCache;
      if (property === "blocked") return generatorBlocked;
      if (property === "parentOrders") return generatorParentOrders;
      if (property === "activatedRules") return generatorActivatedRules;
      const value = Reflect.get(generatorTarget, property, generatorTarget);
      if (typeof value !== "function") return value;
      return (...args: unknown[]) => {
        const method = Reflect.get(generatorTarget, property, generatorTarget);
        return Reflect.apply(method, generatorTarget, args);
      };
    },
    set(_target, property, value) {
      return Reflect.set(generatorTarget, property, value, generatorTarget);
    },
  }) as TeacssGenerator;

  const invalidate = () => {
    if (mode === "active") liveContext.invalidate();
  };
  const filter = (code: string, id: string) => (mode === "active" ? liveContext.filter(code, id) : mode === "staging" && pipelineFilter(code, id));
  const extractStaged = async (code: string, id: string | undefined, extracted: Set<string>) => {
    const candidateConfig = candidateGenerator.config;
    const extraction = snapshotExtraction(candidateConfig);
    await candidateGenerator.applyExtractors(stripSkippedCode(code), id, extracted);
    return candidateGenerator.config === candidateConfig && extraction(candidateConfig) ? extraction : undefined;
  };
  const extract = async (code: string, id?: string) => {
    if (mode === "active") return await liveContext.extract(code, id);
    if (mode === "detached") return;
    if (!id) {
      const stagedExtraction: StagedSourceExtraction = { code, extraction: undefined, id };
      tokens.beginAnonymousExtraction();
      try {
        stagedExtraction.extraction = await extractStaged(code, id, stagedTokens);
      } finally {
        tokens.endAnonymousExtraction();
      }
      stagedAnonymousExtractions.push(stagedExtraction);
      tokens.recordExtraction(stagedExtraction);
      return;
    }

    const request = {};
    stagedExtractionRequests.set(id, request);
    if (!code) {
      stagedModules.delete(id);
      stagedExtractions.set(id, { code, extraction: undefined, id, tokens: new Set() });
      stagedExtractionRequests.delete(id);
      return;
    }

    const next = new Set<string>();
    try {
      const extraction = await extractStaged(code, id, next);
      if (stagedExtractionRequests.get(id) !== request) return;
      stagedModules.set(id, code);
      stagedExtractions.set(id, { code, extraction, id, tokens: next });
    } finally {
      if (stagedExtractionRequests.get(id) === request) stagedExtractionRequests.delete(id);
    }
  };
  const flushActiveTasks = async () => await liveContext.flushTasks();
  const flushTasks = () => (mode === "active" ? flushActiveTasks() : drainTaskQueue(stagedTasks, "Failed to settle staged transformer tasks"));
  const ready = Promise.resolve(result);

  const context = new Proxy(liveContext, {
    get(target, property, receiver) {
      if (property === "generator") return generator;
      if (property === "tokens") return tokens;
      if (property === "modules") return modules;
      if (property === "affectedModules") return affectedModules;
      if (property === "tasks") return mode === "active" ? liveContext.tasks : stagedTasks;
      if (property === "invalidate") return invalidate;
      if (property === "filter") return filter;
      if (property === "extract") return extract;
      if (property === "flushTasks") return flushTasks;
      if (property === "onInvalidate") return (listener: () => void) => subscribe("invalidate", listener);
      if (property === "onReload") return (listener: () => void) => subscribe("reload", listener);
      if (property === "ready") return mode === "active" ? liveContext.ready : ready;
      if (property === "getConfig") return mode === "active" ? liveContext.getConfig : async () => result.config;
      if (property === "getConfigFileList") return mode === "active" ? liveContext.getConfigFileList : () => result.sources;
      return Reflect.get(target, property, receiver);
    },
  }) as TeacssPluginContext<Config>;

  return {
    context,
    stagedExtractions,
    stagedTokens,
    activate() {
      if (disposed) return;
      mode = "active";
      generatorTarget = liveContext.generator;
      generatorCache.use(liveContext.generator.cache);
      generatorBlocked.use(liveContext.generator.blocked);
      generatorParentOrders.use(liveContext.generator.parentOrders);
      generatorActivatedRules.use(liveContext.generator.activatedRules);
      tokens.use(liveContext.tokens);
      modules.use(liveContext.modules);
      affectedModules.use(liveContext.affectedModules);
      for (const subscription of subscriptions) attachSubscription(subscription);
    },
    deactivate() {
      if (mode !== "active") return;
      mode = "detached";
      for (const subscription of subscriptions) {
        subscription.dispose?.();
        subscription.dispose = undefined;
      }
      candidateGenerator.cache = new Map(liveContext.generator.cache);
      candidateGenerator.blocked = new Set(liveContext.generator.blocked);
      candidateGenerator.parentOrders = new Map(liveContext.generator.parentOrders);
      candidateGenerator.activatedRules = new Set(liveContext.generator.activatedRules);
      generatorTarget = candidateGenerator;
      generatorCache.use(candidateGenerator.cache);
      generatorBlocked.use(candidateGenerator.blocked);
      generatorParentOrders.use(candidateGenerator.parentOrders);
      generatorActivatedRules.use(candidateGenerator.activatedRules);
      tokens.use(new Set(liveContext.tokens));
      modules.use(new BetterMap(liveContext.modules));
      affectedModules.use(new Set(liveContext.affectedModules));
    },
    detach() {
      if (disposed) return;
      if (mode === "active") this.deactivate();
      else mode = "detached";
      disposed = true;
      for (const subscription of subscriptions) subscription.dispose?.();
      subscriptions.clear();
      stagedTasks.length = 0;
    },
    async revalidateExtractions() {
      if (mode !== "staging") return;
      const staleExtractions = [...stagedExtractions.values()].filter(({ code, extraction }) => code && !extraction?.(candidateGenerator.config));
      const settled = await Promise.allSettled(
        staleExtractions.map(async (stagedExtraction) => {
          const next = new Set<string>();
          const extraction = await extractStaged(stagedExtraction.code, stagedExtraction.id, next);
          if (!extraction) throw new Error("Candidate extractors changed while reextracting transformer-owned content");
          stagedExtraction.extraction = extraction;
          stagedExtraction.tokens = next;
        }),
      );
      const errors = settled.filter((result): result is PromiseRejectedResult => result.status === "rejected").map(({ reason }) => reason);
      if (errors.length === 1) throw errors[0];
      if (errors.length > 1) throw new AggregateError(errors, "Failed to reextract transformer-owned content");
      if (stagedAnonymousExtractions.some(({ extraction }) => !extraction?.(candidateGenerator.config))) {
        if (tokens.hasInterleavedAnonymousOperations()) {
          throw new Error("Cannot safely replay an anonymous extraction with interleaved token mutations");
        }
        await tokens.rebuildStagedTokens(async (stagedExtraction, extracted) => {
          const extraction = await extractStaged(stagedExtraction.code, stagedExtraction.id, extracted);
          if (!extraction) throw new Error("Candidate extractors changed while reextracting anonymous transformer-owned content");
          stagedExtraction.extraction = extraction;
        });
      }
    },
  };
}
