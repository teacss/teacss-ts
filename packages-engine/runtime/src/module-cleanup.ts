import { type SourceCodeTransformer, type TeacssPluginContext, toArray } from "@teacss/core";
import { runModuleCleanup } from "./module-state";

export async function collectModuleCleanupErrors(
  transformers: readonly SourceCodeTransformer[],
  id: string,
  transformerContext: TeacssPluginContext,
  lifecycleContext: TeacssPluginContext,
  stagedLifecycleIds?: ReadonlySet<string>,
  stagedLifecycleMutations?: Set<string>,
  onStagedLifecycleMutation?: (id: string) => void,
): Promise<unknown[]> {
  const errors: unknown[] = [];
  for (const transformer of toArray(transformers)) {
    try {
      if (!("onModuleRemoved" in transformer)) continue;
      await runModuleCleanup(
        lifecycleContext,
        id,
        async () => {
          await transformer.onModuleRemoved?.(id, transformerContext);
        },
        stagedLifecycleIds,
        stagedLifecycleMutations,
        onStagedLifecycleMutation,
      );
    } catch (error) {
      errors.push(error);
    }
  }
  return errors;
}
