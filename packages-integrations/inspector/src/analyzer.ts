import type { TeacssGenerator } from "@teacss/core";
import type { GenerateResultDTO, MatchedToken } from "./types";

/** Map of source-module id → the tokens extracted from it. */
export type ModuleTokens = Map<string, Set<string>>;

/** Coarse grouping family for a token: its property prefix, else the keyword stem. */
export function categoryOf(token: string): string {
  const at = token.indexOf("@");
  const base = at >= 0 ? token.slice(0, at) : token;
  const colon = base.indexOf(":");
  if (colon >= 0) return base.slice(0, colon);
  return base.split("-")[0] || "misc";
}

/** Invert id → tokens into token → ids, for per-token module attribution. */
function invertModuleTokens(moduleTokens: ModuleTokens): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  for (const [id, tokens] of moduleTokens) {
    for (const token of tokens) {
      let ids = out.get(token);
      if (!ids) {
        ids = new Set();
        out.set(token, ids);
      }
      ids.add(id);
    }
  }
  return out;
}

/** Union of every module's tokens — the whole-project input set. */
export function allTokens(moduleTokens: ModuleTokens): Set<string> {
  const out = new Set<string>();
  for (const tokens of moduleTokens.values()) for (const token of tokens) out.add(token);
  return out;
}

export interface GenerateDTOOptions {
  /** Module attribution source; when given, each matched token lists its files. */
  moduleTokens?: ModuleTokens;
  /** Apply the config safelist (REPL toggle). */
  safelist?: boolean;
  /** Module id for scoped generation. */
  id?: string;
}

/**
 * Run the generator over `input` (a token set or a raw string the generator
 * auto-extracts) and shape the result into the inspector's wire DTO: full CSS,
 * per-layer CSS, and the matched tokens with declaration bodies, counts, and
 * (optionally) which modules used each.
 */
export async function generateDTO(generator: TeacssGenerator, input: Set<string> | string, options: GenerateDTOOptions = {}): Promise<GenerateResultDTO> {
  const result = await generator.generate(input, {
    extendedInfo: true,
    preflights: false,
    safelist: options.safelist ?? false,
    id: options.id,
  });

  const tokenToModules = options.moduleTokens ? invertModuleTokens(options.moduleTokens) : undefined;

  const matched: MatchedToken[] = [];
  for (const [token, info] of result.matched) {
    // StringifiedUtil tuple: [index, selector, body, parent, meta, context, noMerge].
    const css = info.data
      .map((util) => util[2])
      .filter(Boolean)
      .join(" ");
    const modules = tokenToModules ? [...(tokenToModules.get(token) ?? [])].sort() : [];
    matched.push({
      token,
      css,
      // # source modules using the token (1 for the REPL's ad-hoc input). The
      // engine's own `info.count` is only populated for CountableSet inputs.
      count: tokenToModules ? modules.length : 1,
      category: categoryOf(token),
      modules,
    });
  }
  matched.sort((a, b) => b.count - a.count || a.token.localeCompare(b.token));

  const layers = result.layers.map((name) => ({ name, css: result.getLayer(name) ?? "" }));

  return { css: result.css, layers, matched };
}
