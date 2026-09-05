import { AsyncLocalStorage } from "node:async_hooks";
import type { TeacssPluginContext } from "@teacss/core";

interface RuntimeModuleState {
  contents: Map<string, string>;
  inFlightTransforms: Map<string, Set<Promise<void>>>;
  locks: Map<string, Promise<void>>;
  outputs: Map<string, string>;
  phaseRequests: Map<string, Map<string, { count: number; source: string; version: number }>>;
  phaseSuccessfulSources: Map<string, Map<string, string>>;
  pipelineRequestCounts: Map<string, number>;
  pipelineSources: Map<string, string>;
  pipelineVersions: Map<string, number>;
  removalVersions: Map<string, number>;
  sources: Map<string, string>;
  successfulSources: Map<string, string>;
  transformBarriers: Map<string, Promise<void>>;
}

const states = new WeakMap<TeacssPluginContext, RuntimeModuleState>();
interface ModuleCleanupScope {
  active: boolean;
  context: TeacssPluginContext;
  id: string;
  onStagedLifecycleMutation?: (id: string) => void;
  parent?: ModuleCleanupScope;
  stagedLifecycleIds?: ReadonlySet<string>;
  stagedLifecycleMutations?: Set<string>;
  stagedLifecycleOwner?: ModuleCleanupScope;
}

const cleanupScopes = new AsyncLocalStorage<ModuleCleanupScope>();

function currentCleanupScope(context: TeacssPluginContext) {
  const scope = cleanupScopes.getStore();
  return scope?.active === true && scope.context === context ? scope : undefined;
}

export function isModuleCleanupActive(context: TeacssPluginContext, id: string) {
  for (let scope = currentCleanupScope(context); scope; scope = scope.parent) {
    if (scope.active && scope.id === id) return true;
  }
  return false;
}

export function markModuleCleanupMutation(context: TeacssPluginContext, id: string): void {
  const scope = currentCleanupScope(context);
  if (scope?.stagedLifecycleOwner?.active === true && scope.stagedLifecycleIds?.has(id)) {
    scope.stagedLifecycleMutations?.add(id);
    scope.onStagedLifecycleMutation?.(id);
  }
}

function isModuleLifecycleHeldByCleanup(context: TeacssPluginContext, id: string) {
  const scope = currentCleanupScope(context);
  return isModuleCleanupActive(context, id) || (scope?.stagedLifecycleOwner?.active === true && scope.stagedLifecycleIds?.has(id) === true);
}

export async function runModuleCleanup<T>(context: TeacssPluginContext, id: string, cleanup: () => T | Promise<T>, stagedLifecycleIds?: ReadonlySet<string>, stagedLifecycleMutations?: Set<string>, onStagedLifecycleMutation?: (id: string) => void): Promise<T> {
  const inherited = currentCleanupScope(context);
  const scope: ModuleCleanupScope = {
    active: true,
    context,
    id,
    onStagedLifecycleMutation: onStagedLifecycleMutation ?? inherited?.onStagedLifecycleMutation,
    parent: inherited,
    stagedLifecycleIds: stagedLifecycleIds ?? inherited?.stagedLifecycleIds,
    stagedLifecycleMutations: stagedLifecycleMutations ?? inherited?.stagedLifecycleMutations,
  };
  scope.stagedLifecycleOwner = stagedLifecycleIds ? scope : inherited?.stagedLifecycleOwner;
  return await cleanupScopes.run(scope, async () => {
    try {
      return await cleanup();
    } finally {
      // Descendant async work retains this object through AsyncLocalStorage.
      // Closing the lifetime prevents work that outlives the hook from bypassing
      // a later lifecycle lock for the same module.
      scope.active = false;
    }
  });
}

function stateOf(context: TeacssPluginContext): RuntimeModuleState {
  let state = states.get(context);
  if (!state) {
    state = {
      contents: new Map(),
      inFlightTransforms: new Map(),
      locks: new Map(),
      outputs: new Map(),
      phaseRequests: new Map(),
      phaseSuccessfulSources: new Map(),
      pipelineRequestCounts: new Map(),
      pipelineSources: new Map(),
      pipelineVersions: new Map(),
      removalVersions: new Map(),
      sources: new Map(),
      successfulSources: new Map(),
      transformBarriers: new Map(),
    };
    states.set(context, state);
  }
  return state;
}

export function beginModulePhaseRequest(context: TeacssPluginContext, id: string, phase: string, source: string) {
  const state = stateOf(context);
  let phases = state.phaseRequests.get(id);
  if (!phases) {
    phases = new Map();
    state.phaseRequests.set(id, phases);
  }
  const previous = phases.get(phase);
  const request = {
    count: (previous?.count ?? 0) + 1,
    source,
    version: (previous?.version ?? 0) + 1,
  };
  phases.set(phase, request);
  return { removalVersion: state.removalVersions.get(id) ?? 0, version: request.version };
}

export function finishModulePhaseRequest(context: TeacssPluginContext, id: string, phase: string) {
  const state = stateOf(context);
  const phases = state.phaseRequests.get(id);
  const request = phases?.get(phase);
  if (!phases || !request) return;
  if (request.count > 1) request.count--;
  else phases.delete(phase);
  if (!phases.size) state.phaseRequests.delete(id);
  cleanupModuleMetadata(state, id);
}

export function getModulePhaseSource(context: TeacssPluginContext, id: string, phase: string) {
  return stateOf(context).phaseRequests.get(id)?.get(phase)?.source;
}

export function getModulePhaseVersion(context: TeacssPluginContext, id: string, phase: string) {
  return stateOf(context).phaseRequests.get(id)?.get(phase)?.version ?? 0;
}

export function rememberModulePhaseSuccess(context: TeacssPluginContext, id: string, phase: string, source: string) {
  const state = stateOf(context);
  let phases = state.phaseSuccessfulSources.get(id);
  if (!phases) {
    phases = new Map();
    state.phaseSuccessfulSources.set(id, phases);
  }
  phases.set(phase, source);
}

export function getModulePhaseSuccessfulSource(context: TeacssPluginContext, id: string, phase: string) {
  return stateOf(context).phaseSuccessfulSources.get(id)?.get(phase);
}

export function beginModulePipelineRequest(context: TeacssPluginContext, id: string, source: string) {
  const state = stateOf(context);
  const version = (state.pipelineVersions.get(id) ?? 0) + 1;
  state.pipelineRequestCounts.set(id, (state.pipelineRequestCounts.get(id) ?? 0) + 1);
  state.pipelineSources.set(id, source);
  state.pipelineVersions.set(id, version);
  return { removalVersion: state.removalVersions.get(id) ?? 0, version };
}

export function finishModulePipelineRequest(context: TeacssPluginContext, id: string) {
  const state = stateOf(context);
  const count = (state.pipelineRequestCounts.get(id) ?? 1) - 1;
  if (count > 0) state.pipelineRequestCounts.set(id, count);
  else state.pipelineRequestCounts.delete(id);
  cleanupModuleMetadata(state, id);
}

export function getModulePipelineVersion(context: TeacssPluginContext, id: string) {
  return stateOf(context).pipelineVersions.get(id) ?? 0;
}

export function getModulePipelineSource(context: TeacssPluginContext, id: string) {
  return stateOf(context).pipelineSources.get(id);
}

export function getModuleRemovalVersion(context: TeacssPluginContext, id: string) {
  return stateOf(context).removalVersions.get(id) ?? 0;
}

async function beginModuleOperation(context: TeacssPluginContext, id: string, waitForBarrier: boolean) {
  const state = stateOf(context);
  if (!isModuleLifecycleHeldByCleanup(context, id)) {
    while (true) {
      const lifecycle = state.locks.get(id);
      if (lifecycle) {
        await lifecycle;
        continue;
      }
      if (waitForBarrier) {
        const barrier = state.transformBarriers.get(id);
        if (barrier) {
          await barrier;
          continue;
        }
      }
      break;
    }
  }

  let settle = () => {};
  const pending = new Promise<void>((resolve) => {
    settle = resolve;
  });
  let inFlight = state.inFlightTransforms.get(id);
  if (!inFlight) {
    inFlight = new Set();
    state.inFlightTransforms.set(id, inFlight);
  }
  inFlight.add(pending);
  const removalVersion = state.removalVersions.get(id) ?? 0;
  let finished = false;

  return {
    removalVersion,
    finish() {
      if (finished) return;
      finished = true;
      inFlight.delete(pending);
      if (!inFlight.size) state.inFlightTransforms.delete(id);
      cleanupModuleMetadata(state, id);
      settle();
    },
  };
}

export async function beginModuleTransform(context: TeacssPluginContext, id: string) {
  return await beginModuleOperation(context, id, true);
}

export async function beginModuleExtraction(context: TeacssPluginContext, id: string) {
  return await beginModuleOperation(context, id, false);
}

export function markModuleRemoved(context: TeacssPluginContext, id: string) {
  const state = stateOf(context);
  state.removalVersions.set(id, (state.removalVersions.get(id) ?? 0) + 1);
  const pending = Array.from(state.inFlightTransforms.get(id) ?? []);
  if (!pending.length) {
    cleanupModuleMetadata(state, id);
    return;
  }
  const barrier = Promise.allSettled(pending).then(() => {
    if (state.transformBarriers.get(id) === barrier) state.transformBarriers.delete(id);
  });
  state.transformBarriers.set(id, barrier);
}

export function wasModuleRemoved(context: TeacssPluginContext, id: string, version: number) {
  return (stateOf(context).removalVersions.get(id) ?? 0) !== version;
}

export function rememberModuleSource(context: TeacssPluginContext, id: string, source: string) {
  markModuleCleanupMutation(context, id);
  const state = stateOf(context);
  state.pipelineSources.set(id, source);
  state.sources.set(id, source);
}

export function rememberModuleContent(context: TeacssPluginContext, id: string, content: string) {
  stateOf(context).contents.set(id, content);
}

export function forgetModuleContent(context: TeacssPluginContext, id: string) {
  stateOf(context).contents.delete(id);
}

export function getModuleContent(context: TeacssPluginContext, id: string) {
  return stateOf(context).contents.get(id);
}

export function getModuleContents(context: TeacssPluginContext) {
  return stateOf(context).contents.entries();
}

export function forgetModuleSource(context: TeacssPluginContext, id: string) {
  const state = stateOf(context);
  state.pipelineSources.delete(id);
  state.sources.delete(id);
  cleanupModuleMetadata(state, id);
}

export function getModuleSource(context: TeacssPluginContext, id: string) {
  return stateOf(context).sources.get(id);
}

export function getModuleSources(context: TeacssPluginContext) {
  return stateOf(context).sources.entries();
}

export function rememberModuleOutput(context: TeacssPluginContext, id: string, output: string, source: string) {
  markModuleCleanupMutation(context, id);
  const state = stateOf(context);
  state.outputs.set(id, output);
  state.phaseSuccessfulSources.delete(id);
  state.successfulSources.set(id, source);
}

export function getModuleSuccessfulSource(context: TeacssPluginContext, id: string) {
  return stateOf(context).successfulSources.get(id);
}

export function forgetModuleOutput(context: TeacssPluginContext, id: string) {
  const state = stateOf(context);
  state.outputs.delete(id);
  state.phaseSuccessfulSources.delete(id);
  state.successfulSources.delete(id);
}

/**
 * Read the last successful full-pipeline output tracked for a module.
 *
 * Build-integration API. Use `ctx.modules` for active extracted modules.
 */
export function getModuleOutput(context: TeacssPluginContext, id: string) {
  return stateOf(context).outputs.get(id);
}

export async function acquireModuleLifecycle(context: TeacssPluginContext, id: string): Promise<() => void> {
  if (isModuleLifecycleHeldByCleanup(context, id)) return () => {};
  const state = stateOf(context);
  const previous = state.locks.get(id);
  let release = () => {};
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  state.locks.set(id, current);
  await previous;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (state.locks.get(id) === current) state.locks.delete(id);
    release();
  };
}

function cleanupModuleMetadata(state: RuntimeModuleState, id: string) {
  if (state.inFlightTransforms.has(id) || state.outputs.has(id) || state.phaseRequests.has(id) || state.phaseSuccessfulSources.has(id) || state.pipelineRequestCounts.has(id) || state.pipelineSources.has(id) || state.sources.has(id) || state.successfulSources.has(id)) return;
  state.pipelineVersions.delete(id);
  state.removalVersions.delete(id);
}
