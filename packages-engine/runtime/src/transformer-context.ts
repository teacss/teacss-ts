import type { LoadConfigResult } from "@teacss/config";
import type { PreparedGeneratorConfig, TeacssGenerator, TeacssPluginContext, UserConfig } from "@teacss/core";
import { BetterMap } from "@teacss/core";
import { stripSkippedCode } from "./skip-code";

class SwitchableSet<T> extends Set<T> {
  constructor(private target: Set<T>) {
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
    this.target.forEach((value, value2) => callback.call(thisArg, value, value2, this));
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
    this.target.forEach((value, key) => callback.call(thisArg, value, key, this));
  }

  override get(key: K) {
    return this.target.get(key);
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
  const stagedExtractions = new Map<string, { code: string; tokens: Set<string> }>();
  const stagedExtractionRequests = new Map<string, object>();
  const stagedAffectedModules = new Set<string>();
  const stagedTasks: Promise<unknown>[] = [];
  const tokens = new SwitchableSet(stagedTokens);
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
  const extract = async (code: string, id?: string) => {
    if (mode === "active") return await liveContext.extract(code, id);
    if (mode === "detached") return;
    if (!id) {
      await candidateGenerator.applyExtractors(stripSkippedCode(code), id, stagedTokens);
      return;
    }

    const request = {};
    stagedExtractionRequests.set(id, request);
    if (!code) {
      stagedModules.delete(id);
      stagedExtractions.set(id, { code, tokens: new Set() });
      stagedExtractionRequests.delete(id);
      return;
    }

    const next = new Set<string>();
    try {
      await candidateGenerator.applyExtractors(stripSkippedCode(code), id, next);
      if (stagedExtractionRequests.get(id) !== request) return;
      stagedModules.set(id, code);
      stagedExtractions.set(id, { code, tokens: next });
    } finally {
      if (stagedExtractionRequests.get(id) === request) stagedExtractionRequests.delete(id);
    }
  };
  const flushTasks = async () => {
    if (mode === "active") return await liveContext.flushTasks();
    const errors: unknown[] = [];
    while (stagedTasks.length) {
      const batch = [...stagedTasks];
      const settled = await Promise.allSettled(batch);
      for (const task of batch) {
        const index = stagedTasks.indexOf(task);
        if (index >= 0) stagedTasks.splice(index, 1);
      }
      for (const result of settled) if (result.status === "rejected") errors.push(result.reason);
    }
    if (errors.length === 1) throw errors[0];
    if (errors.length > 1) throw new AggregateError(errors, "Failed to settle staged transformer tasks");
  };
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
  };
}
