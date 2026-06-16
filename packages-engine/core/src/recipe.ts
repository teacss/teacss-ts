import { LAYER_RECIPES } from "./constants";
import type { NormalizedRecipe, NormalizedRecipeBlock, RecipeSelector, RecipeSelectorInput } from "./types";
import { e } from "./utils";

/**
 * Recipe engine (#20–#23) — config-driven full-emit.
 *
 * A normalized recipe (#19) is expanded into a bounded list of
 * {@link NormalizedRecipeBlock}s — one per (part, stage[, attrs]) — and each block
 * compiles to a selector via the active `recipeSelector` hook (#21). The whole set
 * is emitted unconditionally (does not depend on source scanning). Stage order
 * base < variant < compound drives the `sort` key (#22), which — when selectors
 * are specificity-0 `:where()` — is what decides overrides within the recipes layer.
 *
 * Design stance (purity): the block *model* (part / variant / compound expansion,
 * stage ordering) is a generic, DOM-agnostic component-styling primitive and is
 * the engine's concern. The specific output convention — the v1
 * `:where([data-scope][data-part][data-*])` shape implemented by
 * {@link defaultRecipeSelector} — is only a **built-in default**, overridable per
 * config via `recipeSelector`. This mirrors how core ships `extractorSplit` and
 * `DEFAULT_LAYERS`: a sensible default that any preset or user can replace. Core
 * therefore owns the recipe *mechanism* without hard-coding a DOM contract.
 */

/** Sort bases per stage; later stages win within the recipes layer (#22). */
const STAGE_SORT: Record<NormalizedRecipeBlock["stage"], number> = {
  base: 0,
  variant: 1000,
  compound: 2000,
};

/**
 * Expand a normalized recipe into emit blocks (#20). Bounded, no cartesian blowup:
 * - base: one block per part,
 * - variant: one block per (group, value, part),
 * - compound: one block per explicitly-listed compoundVariant × part.
 */
export function expandRecipeBlocks(recipe: NormalizedRecipe, layer: string = LAYER_RECIPES): NormalizedRecipeBlock[] {
  const blocks: NormalizedRecipeBlock[] = [];
  let order = 0;

  const push = (part: string, stage: NormalizedRecipeBlock["stage"], tokens: NormalizedRecipeBlock["tokens"], attrs?: NormalizedRecipeBlock["attrs"]) => {
    // Empty token strings contribute no CSS; skip them (a part may declare "").
    if (typeof tokens === "string" && tokens.trim() === "") return;
    blocks.push({ recipe: recipe.name, part, stage, attrs, tokens, sort: STAGE_SORT[stage] + order++, layer });
  };

  // base — every part's base tokens
  for (const [part, tokens] of Object.entries(recipe.part)) {
    push(part, "base", tokens);
  }

  // variant — each (group, value, part)
  for (const [group, values] of Object.entries(recipe.variant)) {
    for (const [value, partMap] of Object.entries(values)) {
      for (const [part, tokens] of Object.entries(partMap)) {
        push(part, "variant", tokens, { [group]: value });
      }
    }
  }

  // compound — only the explicitly-listed combinations
  for (const cv of recipe.compoundVariants) {
    for (const [part, tokens] of Object.entries(cv.then)) {
      push(part, "compound", tokens, { ...cv.when });
    }
  }

  return blocks;
}

/** Render `data-*` attrs as attribute selectors; boolean true → bare `[data-x]`. */
function attrsToSelector(attrs: Record<string, string | boolean> | undefined): string {
  if (!attrs) return "";
  return Object.entries(attrs)
    .map(([k, v]) => (v === true ? `[data-${e(k)}]` : `[data-${e(k)}="${e(String(v))}"]`))
    .join("");
}

/**
 * The built-in default `recipeSelector`: the v1
 * `:where([data-scope][data-part][data-*])` contract (specificity 0). This is a
 * replaceable default — set `recipeSelector` in config to emit any other shape;
 * core does not hard-code this DOM convention into the engine.
 */
export const defaultRecipeSelector: RecipeSelector = (block: RecipeSelectorInput): string => {
  const inner = `[data-scope="${e(block.scope)}"][data-part="${e(block.part)}"]${attrsToSelector(block.attrs)}`;
  return `:where(${inner})`;
};

/** Build the selector for a block, using a custom `recipeSelector` hook or the default. */
export function recipeBlockSelector(block: NormalizedRecipeBlock, selector: RecipeSelector = defaultRecipeSelector): string {
  return selector({ scope: block.recipe, part: block.part, attrs: block.attrs });
}

export { LAYER_RECIPES };
