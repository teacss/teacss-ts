// The default `teacss` entry exposes runtime class APIs.
// `cn` is pre-bound to the standard and official icon vocabularies, engine-free.
// Engine API: `teacss/core`.

import { createDefiner, createMerger, defineRecipe as standaloneDefineRecipe, type Merger } from "@teacss/classes";
import { pluginIcon } from "@teacss/preset-icons/merge";
import { pluginStandard } from "@teacss/preset-standard/merge";

export type { ClassProp, VariantProps } from "@teacss/classes";

export const cn: Merger = createMerger({
  plugins: [pluginStandard, pluginIcon],
});

export const defineRecipe: typeof standaloneDefineRecipe = createDefiner({
  merge: cn,
});
