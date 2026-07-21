import type { EncodedSourceMap } from "@jridgewell/remapping";
import remapping from "@jridgewell/remapping";
import type { SourceCodeTransformer, SourceCodeTransformerEnforce, TeacssPluginContext } from "@teacss/core";
import { IGNORE_COMMENT } from "@teacss/core";
import MagicString from "magic-string";
import { collectModuleCleanupErrors } from "./module-cleanup";
import {
  beginModulePhaseRequest,
  beginModulePipelineRequest,
  beginModuleTransform,
  finishModulePhaseRequest,
  finishModulePipelineRequest,
  getModulePhaseSource,
  getModulePhaseSuccessfulSource,
  getModulePhaseVersion,
  getModulePipelineSource,
  getModulePipelineVersion,
  getModuleRemovalVersion,
  getModuleSuccessfulSource,
  rememberModuleOutput,
  rememberModulePhaseSuccess,
  rememberModuleSource,
  wasModuleRemoved,
} from "./module-state";
import { canResetSkippedRegions, createSkipMagicString, createSkipRestore, findMissingSkipRegions, findRemovedSkipRegions, hasPartialSkipRelocation, hasUnsafeSkipEdits, maskSkippedCode, resetSkippedRegions, restoresEverySkipRegion, type SkipRegion } from "./skip-code";
import { getTransformerContext } from "./transformer-context";

function composeSourceMaps(maps: EncodedSourceMap[], original: string): EncodedSourceMap {
  return remapping([...maps].reverse(), (_, context) => {
    context.content = original;
    return null;
  }) as EncodedSourceMap;
}

function transformResult(code: string, createMap: () => EncodedSourceMap) {
  let map: EncodedSourceMap | undefined;
  let mapFactory: (() => EncodedSourceMap) | undefined = createMap;
  let mapResolved = false;
  return {
    code,
    get map() {
      if (!mapResolved) {
        map = mapFactory!();
        mapFactory = undefined;
        mapResolved = true;
      }
      return map!;
    },
    set map(value) {
      map = value;
      mapFactory = undefined;
      mapResolved = true;
    },
  };
}

function unchangedTransformResult(code: string, id: string) {
  return transformResult(code, () => new MagicString(code).generateMap({ hires: true, includeContent: true, source: id }) as EncodedSourceMap);
}

async function notifyModuleRemoved(transformers: readonly SourceCodeTransformer[], id: string, transformerContext: TeacssPluginContext, lifecycleContext: TeacssPluginContext) {
  const errors = await collectModuleCleanupErrors(transformers, id, transformerContext, lifecycleContext);
  if (errors.length === 1) throw errors[0];
  if (errors.length > 1) throw new AggregateError(errors, `Failed to clean module "${id}"`);
}

async function cleanupTransformFailure(transformers: readonly SourceCodeTransformer[], id: string, transformerContext: TeacssPluginContext, lifecycleContext: TeacssPluginContext) {
  try {
    await notifyModuleRemoved(transformers, id, transformerContext, lifecycleContext);
    return [] as unknown[];
  } catch (cleanupError) {
    return cleanupError instanceof AggregateError ? cleanupError.errors : [cleanupError];
  }
}

function throwTransformFailure(error: unknown, secondaryErrors: readonly unknown[], label: string): never {
  if (secondaryErrors.length) throw new AggregateError([error, ...secondaryErrors], error instanceof Error ? error.message : label);
  throw error;
}

function selectTransformers(transformerContext: TeacssPluginContext, enforce: SourceCodeTransformerEnforce): SourceCodeTransformer[] {
  return (transformerContext.generator.config.transformers ?? []).filter((transformer) => (transformer.enforce || "default") === enforce);
}

async function runSelectedTransformers(transformerContext: TeacssPluginContext, transformers: readonly SourceCodeTransformer[], original: string, id: string) {
  if (!transformers.length) return;

  let code = original;
  let skipMap: Map<string, string> | undefined;
  let skipRegions: SkipRegion[] | undefined;
  let s: MagicString | undefined;
  let createMaps: Array<() => EncodedSourceMap> | undefined;

  for (const t of transformers) {
    if (t.idFilter) {
      if (!t.idFilter(id)) continue;
    } else if (!transformerContext.filter(code, id)) {
      continue;
    }
    if (!s) {
      skipMap ??= new Map<string, string>();
      const masked = maskSkippedCode(code, skipMap);
      const prepared = createSkipMagicString(masked, skipMap);
      s = prepared.s;
      skipRegions = prepared.regions;
    }
    const activeSkipMap = skipMap!;
    await t.transform(s, id, transformerContext);
    if (s.hasChanged()) {
      const activeSkipRegions = skipRegions!;
      if (hasUnsafeSkipEdits(s, activeSkipRegions)) throw new Error(`Failed to restore skipped source in "${id}"`);
      const changed = s.clone();
      if (hasPartialSkipRelocation(s, activeSkipRegions, activeSkipMap)) throw new Error(`Failed to restore skipped source in "${id}"`);
      let restored;
      if (canResetSkippedRegions(s, activeSkipRegions)) {
        const removed = findRemovedSkipRegions(s, activeSkipRegions);
        resetSkippedRegions(
          changed,
          activeSkipRegions.filter((region) => !removed.has(region)),
          s,
        );
        restored = createSkipRestore(changed.toString(), activeSkipMap);
        if (restored.anchorsValid && removed.size) {
          const missing = findMissingSkipRegions(restored, removed, activeSkipRegions);
          if (missing.length) {
            resetSkippedRegions(changed, missing, s);
            restored = createSkipRestore(changed.toString(), activeSkipMap);
          }
        }
      } else {
        restored = createSkipRestore(changed.toString(), activeSkipMap);
      }
      if (!restoresEverySkipRegion(restored, activeSkipRegions)) throw new Error(`Failed to restore skipped source in "${id}"`);
      code = restored.code;
      const normalizer = restored.normalizer;
      createMaps ??= [];
      createMaps.push(() => {
        const changedMap = changed.generateMap({ hires: true, source: id }) as EncodedSourceMap;
        if (!normalizer) return changedMap;
        const normalizationMap = normalizer.generateMap({ hires: true, source: id }) as EncodedSourceMap;
        return composeSourceMaps([changedMap, normalizationMap], original);
      });
      activeSkipMap.clear();
      skipRegions = undefined;
      s = undefined;
    }
  }

  if (code !== original) {
    return transformResult(code, () =>
      composeSourceMaps(
        createMaps!.map((createMap) => createMap()),
        original,
      ),
    );
  }
}

function runTransformers(transformerContext: TeacssPluginContext, transformers: readonly SourceCodeTransformer[], original: string, id: string) {
  if (original.includes(IGNORE_COMMENT)) return;
  return runSelectedTransformers(transformerContext, transformers, original, id);
}

export async function applyTransformers(ctx: TeacssPluginContext, original: string, id: string, enforce: SourceCodeTransformerEnforce = "default") {
  const request = beginModulePhaseRequest(ctx, id, enforce, original);
  const operation = await beginModuleTransform(ctx, id);
  let transformerContext = getTransformerContext(ctx);
  try {
    if (wasModuleRemoved(ctx, id, request.removalVersion)) return;
    while (true) {
      const transformers = selectTransformers(transformerContext, enforce);
      let result: Awaited<ReturnType<typeof runTransformers>>;
      try {
        result = await runTransformers(transformerContext, transformers, original, id);
      } catch (error) {
        const secondaryErrors = await cleanupTransformFailure(transformers, id, transformerContext, ctx);
        if (getModulePhaseVersion(ctx, id, enforce) !== request.version) {
          let latest: Awaited<ReturnType<typeof restoreLatestTransformerPhaseState>>;
          try {
            latest = await restoreLatestTransformerPhaseState(ctx, id, enforce);
          } catch (restoreError) {
            secondaryErrors.push(restoreError);
          }
          if (latest) {
            if (secondaryErrors.length) throwTransformFailure(error, secondaryErrors, `Transformer phase cleanup failed for module "${id}"`);
            return latest;
          }
        } else {
          try {
            await restoreSuccessfulTransformerPhaseState(ctx, id, enforce);
          } catch (restoreError) {
            secondaryErrors.push(restoreError);
          }
        }
        throwTransformFailure(error, secondaryErrors, `Transformer phase failed for module "${id}"`);
      }
      if (wasModuleRemoved(ctx, id, request.removalVersion)) {
        await notifyModuleRemoved(transformers, id, transformerContext, ctx);
        return;
      }
      const current = getTransformerContext(ctx);
      if (current === transformerContext) {
        if (getModulePhaseVersion(ctx, id, enforce) !== request.version) {
          await notifyModuleRemoved(transformers, id, transformerContext, ctx);
          return await restoreLatestTransformerPhaseState(ctx, id, enforce);
        }
        rememberModulePhaseSuccess(ctx, id, enforce, original);
        return result;
      }
      await notifyModuleRemoved(transformers, id, transformerContext, ctx);
      transformerContext = getTransformerContext(ctx);
    }
  } finally {
    operation.finish();
    finishModulePhaseRequest(ctx, id, enforce);
  }
}

async function restoreLatestTransformerPhaseState(ctx: TeacssPluginContext, id: string, enforce: SourceCodeTransformerEnforce) {
  while (true) {
    const source = getModulePhaseSource(ctx, id, enforce);
    if (source == null) return;
    const phaseVersion = getModulePhaseVersion(ctx, id, enforce);
    const removalVersion = getModuleRemovalVersion(ctx, id);
    const transformerContext = getTransformerContext(ctx);
    const transformers = selectTransformers(transformerContext, enforce);
    let result: Awaited<ReturnType<typeof runTransformers>>;
    try {
      result = await runTransformers(transformerContext, transformers, source, id);
    } catch (error) {
      const cleanupErrors = await cleanupTransformFailure(transformers, id, transformerContext, ctx);
      throwTransformFailure(error, cleanupErrors, `Failed to restore transformer phase for module "${id}"`);
    }

    if (getModuleRemovalVersion(ctx, id) !== removalVersion) {
      await notifyModuleRemoved(transformers, id, transformerContext, ctx);
      return;
    }
    if (getModulePhaseVersion(ctx, id, enforce) === phaseVersion && getModulePhaseSource(ctx, id, enforce) === source && getTransformerContext(ctx) === transformerContext) {
      rememberModulePhaseSuccess(ctx, id, enforce, source);
      return result ?? unchangedTransformResult(source, id);
    }
    await notifyModuleRemoved(transformers, id, transformerContext, ctx);
  }
}

async function restoreSuccessfulTransformerPhaseState(ctx: TeacssPluginContext, id: string, enforce: SourceCodeTransformerEnforce) {
  while (true) {
    const source = getModulePhaseSuccessfulSource(ctx, id, enforce);
    if (source == null) return;
    const removalVersion = getModuleRemovalVersion(ctx, id);
    const transformerContext = getTransformerContext(ctx);
    const transformers = selectTransformers(transformerContext, enforce);
    let result: Awaited<ReturnType<typeof runTransformers>>;
    try {
      result = await runTransformers(transformerContext, transformers, source, id);
    } catch (error) {
      const cleanupErrors = await cleanupTransformFailure(transformers, id, transformerContext, ctx);
      throwTransformFailure(error, cleanupErrors, `Failed to restore last successful transformer phase for module "${id}"`);
    }
    if (getModuleRemovalVersion(ctx, id) !== removalVersion) {
      await notifyModuleRemoved(transformers, id, transformerContext, ctx);
      return;
    }
    if (getModulePhaseSuccessfulSource(ctx, id, enforce) === source && getTransformerContext(ctx) === transformerContext) return result ?? unchangedTransformResult(source, id);
    await notifyModuleRemoved(transformers, id, transformerContext, ctx);
  }
}

async function runTransformerPipeline(transformerContext: TeacssPluginContext, original: string, id: string) {
  if (!transformerContext.generator.config.transformers?.length || original.includes(IGNORE_COMMENT)) return;

  let code = original;
  let result: Awaited<ReturnType<typeof runTransformers>>;
  const results: NonNullable<Awaited<ReturnType<typeof runTransformers>>>[] = [];

  for (const enforce of ["pre", "default", "post"] as const) {
    const next = await runSelectedTransformers(transformerContext, selectTransformers(transformerContext, enforce), code, id);
    if (!next) continue;
    code = next.code;
    results.push(next);
    result = next;
    if (enforce !== "post" && code.includes(IGNORE_COMMENT)) break;
  }

  return result
    ? transformResult(result.code, () =>
        composeSourceMaps(
          results.map(({ map }) => map),
          original,
        ),
      )
    : undefined;
}

async function restoreLatestTransformerState(ctx: TeacssPluginContext, id: string) {
  while (true) {
    const source = getModulePipelineSource(ctx, id);
    if (source == null) return;
    const pipelineVersion = getModulePipelineVersion(ctx, id);
    const removalVersion = getModuleRemovalVersion(ctx, id);
    const transformerContext = getTransformerContext(ctx);
    const transformers = [...(transformerContext.generator.config.transformers ?? [])];
    let result: Awaited<ReturnType<typeof runTransformerPipeline>>;
    try {
      result = await runTransformerPipeline(transformerContext, source, id);
    } catch (error) {
      const cleanupErrors = await cleanupTransformFailure(transformers, id, transformerContext, ctx);
      throwTransformFailure(error, cleanupErrors, `Failed to restore transformer pipeline for module "${id}"`);
    }

    if (getModuleRemovalVersion(ctx, id) !== removalVersion) {
      await notifyModuleRemoved(transformers, id, transformerContext, ctx);
      return;
    }
    if (getModulePipelineVersion(ctx, id) === pipelineVersion && getModulePipelineSource(ctx, id) === source && getTransformerContext(ctx) === transformerContext) {
      const latest = result ?? unchangedTransformResult(source, id);
      rememberModuleOutput(ctx, id, latest.code, source);
      return latest;
    }
    await notifyModuleRemoved(transformers, id, transformerContext, ctx);
  }
}

async function restoreSuccessfulTransformerState(ctx: TeacssPluginContext, id: string) {
  while (true) {
    const source = getModuleSuccessfulSource(ctx, id);
    if (source == null) return;
    const removalVersion = getModuleRemovalVersion(ctx, id);
    const transformerContext = getTransformerContext(ctx);
    const transformers = [...(transformerContext.generator.config.transformers ?? [])];
    let result: Awaited<ReturnType<typeof runTransformerPipeline>>;
    try {
      result = await runTransformerPipeline(transformerContext, source, id);
    } catch (error) {
      const cleanupErrors = await cleanupTransformFailure(transformers, id, transformerContext, ctx);
      throwTransformFailure(error, cleanupErrors, `Failed to restore last successful transformer state for module "${id}"`);
    }
    if (getModuleRemovalVersion(ctx, id) !== removalVersion) {
      await notifyModuleRemoved(transformers, id, transformerContext, ctx);
      return;
    }
    if (getModuleSuccessfulSource(ctx, id) === source && getTransformerContext(ctx) === transformerContext) {
      const restored = result ?? unchangedTransformResult(source, id);
      rememberModuleOutput(ctx, id, restored.code, source);
      return restored;
    }
    await notifyModuleRemoved(transformers, id, transformerContext, ctx);
  }
}

/** Run source transformers in their stable pre → default → post order. */
export async function applyTransformerPipeline(ctx: TeacssPluginContext, original: string, id: string) {
  const request = beginModulePipelineRequest(ctx, id, original);
  const operation = await beginModuleTransform(ctx, id);
  if (wasModuleRemoved(ctx, id, request.removalVersion)) {
    operation.finish();
    finishModulePipelineRequest(ctx, id);
    return;
  }
  if (getModulePipelineVersion(ctx, id) === request.version) rememberModuleSource(ctx, id, original);
  let transformerContext = getTransformerContext(ctx);
  try {
    while (true) {
      const transformers = [...(transformerContext.generator.config.transformers ?? [])];
      let result: Awaited<ReturnType<typeof runTransformerPipeline>>;
      try {
        result = await runTransformerPipeline(transformerContext, original, id);
      } catch (error) {
        const secondaryErrors = await cleanupTransformFailure(transformers, id, transformerContext, ctx);
        let restorationFailed = false;
        if (getModulePipelineVersion(ctx, id) !== request.version) {
          let latest: Awaited<ReturnType<typeof restoreLatestTransformerState>>;
          try {
            latest = await restoreLatestTransformerState(ctx, id);
          } catch (restoreError) {
            secondaryErrors.push(restoreError);
            restorationFailed = true;
          }
          if (latest) {
            if (secondaryErrors.length) throwTransformFailure(error, secondaryErrors, `Transformer cleanup failed for module "${id}"`);
            return latest;
          }
        } else {
          try {
            await restoreSuccessfulTransformerState(ctx, id);
          } catch (restoreError) {
            secondaryErrors.push(restoreError);
            restorationFailed = true;
          }
        }
        if (restorationFailed) {
          try {
            await ctx.extract("", id);
          } catch (discardError) {
            secondaryErrors.push(discardError);
          }
        }
        throwTransformFailure(error, secondaryErrors, `Transformer pipeline failed for module "${id}"`);
      }
      if (wasModuleRemoved(ctx, id, request.removalVersion)) {
        await notifyModuleRemoved(transformers, id, transformerContext, ctx);
        return;
      }
      const current = getTransformerContext(ctx);
      if (current === transformerContext) {
        if (getModulePipelineVersion(ctx, id) !== request.version) {
          await notifyModuleRemoved(transformers, id, transformerContext, ctx);
          return await restoreLatestTransformerState(ctx, id);
        }
        rememberModuleOutput(ctx, id, result?.code ?? original, original);
        return result;
      }
      await notifyModuleRemoved(transformers, id, transformerContext, ctx);
      transformerContext = getTransformerContext(ctx);
    }
  } finally {
    operation.finish();
    finishModulePipelineRequest(ctx, id);
  }
}

/** @internal Replay a source while its module lifecycle lock is held. */
export async function replayTransformerPipeline(ctx: TeacssPluginContext, original: string, id: string) {
  return await runTransformerPipeline(ctx, original, id);
}
