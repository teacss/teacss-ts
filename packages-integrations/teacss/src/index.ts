// The default `teacss` entry exposes runtime class APIs.
// `cn` is pre-bound to the standard and official icon vocabularies, engine-free.
// Engine API: `teacss/core`.

import { createDefiner, createMerger, type Merger, type RecipeDefiner } from "@teacss/classes";
import { pluginIcon } from "@teacss/preset-icons/merge";
import { pluginStandard } from "@teacss/preset-standard/merge";

export type { ClassProp, RecipeIntrospection, VariantProps } from "@teacss/classes";
export * from "@teacss/preset-standard/constants";

export const cn: Merger = createMerger({
  plugins: [pluginStandard, pluginIcon],
});

let boundRecipeDefiner: RecipeDefiner | undefined;

export const recipe = ((definition: unknown) => {
  boundRecipeDefiner ??= createDefiner({
    merge: cn,
  });
  return boundRecipeDefiner(definition as never);
}) as RecipeDefiner;
