import type { EncodedSourceMap } from "@jridgewell/remapping";
import remapping from "@jridgewell/remapping";
import type { SourceCodeTransformerEnforce, TeacssPluginContext } from "@teacss/core";
import { IGNORE_COMMENT, restoreSkipCode, SKIP_COMMENT_RE, transformSkipCode } from "@teacss/core";
import MagicString from "magic-string";

export async function applyTransformers(ctx: TeacssPluginContext, original: string, id: string, enforce: SourceCodeTransformerEnforce = "default") {
  if (original.includes(IGNORE_COMMENT)) return;

  const transformers = (ctx.generator.config.transformers || []).filter((i) => (i.enforce || "default") === enforce);
  if (!transformers.length) return;

  const skipMap = new Map<string, string>();
  let code = original;
  let s = new MagicString(transformSkipCode(code, skipMap, SKIP_COMMENT_RE, "@teacss-skip-placeholder-"));
  const maps: EncodedSourceMap[] = [];

  for (const t of transformers) {
    if (t.idFilter) {
      if (!t.idFilter(id)) continue;
    } else if (!ctx.filter(code, id)) {
      continue;
    }
    await t.transform(s, id, ctx);
    if (s.hasChanged()) {
      code = restoreSkipCode(s.toString(), skipMap);
      maps.push(s.generateMap({ hires: true, source: id }) as EncodedSourceMap);
      s = new MagicString(code);
    }
  }

  if (code !== original) {
    // ctx.affectedModules.add(id)
    return {
      code,
      map: remapping(maps, (_, ctx) => {
        ctx.content = code;
        return null;
      }) as any,
    };
  }
}

/** Run source transformers in their stable pre → default → post order. */
export async function applyTransformerPipeline(ctx: TeacssPluginContext, original: string, id: string) {
  let code = original;
  let result: Awaited<ReturnType<typeof applyTransformers>>;

  for (const enforce of ["pre", "default", "post"] as const) {
    const next = await applyTransformers(ctx, code, id, enforce);
    if (!next) continue;
    code = next.code;
    result = next;
  }

  return result;
}
