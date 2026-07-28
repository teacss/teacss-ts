// The default `teacss` entry exposes runtime class APIs.
// `cn` is pre-bound to the standard and official icon vocabularies, engine-free.
// Engine API: `teacss/core`.

import { createDefiner, createMerger, type Merger, defineRecipe as standaloneDefineRecipe } from "@teacss/classes";
import { pluginIcon } from "@teacss/preset-icons/merge";
import { pluginStandard } from "@teacss/preset-standard/merge";

export type { ClassProp, VariantProps } from "@teacss/classes";

export const cn: Merger = createMerger({
  plugins: [pluginStandard, pluginIcon],
});

let boundRecipeDefiner: typeof standaloneDefineRecipe | undefined;

export const defineRecipe = ((definition: unknown) => {
  boundRecipeDefiner ??= createDefiner({
    merge: cn,
  });
  return boundRecipeDefiner(definition as never);
}) as typeof standaloneDefineRecipe;
