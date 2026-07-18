import type { SourceCodeTransformer, TeacssPluginContext } from "@teacss/core";
import { runModuleCleanup } from "./module-state";

export async function collectModuleCleanupErrors(transformers: readonly SourceCodeTransformer[], id: string, transformerContext: TeacssPluginContext, lifecycleContext: TeacssPluginContext): Promise<unknown[]> {
  const errors: unknown[] = [];
  for (const transformer of transformers) {
    try {
      if (!("onModuleRemoved" in transformer)) continue;
      await runModuleCleanup(lifecycleContext, id, async () => {
        await transformer.onModuleRemoved?.(id, transformerContext);
      });
    } catch (error) {
      errors.push(error);
    }
  }
  return errors;
}
