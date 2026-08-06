// The default `teacss` entry exposes runtime class APIs.
// `cn` is pre-bound to the standard and official icon vocabularies, engine-free.
// Engine API: `teacss/core`.

import { createMerger, createReciper, type Merger, type Reciper } from "@teacss/classes";
import { pluginIcon } from "@teacss/preset-icons/merge";
import { pluginStandard } from "@teacss/preset-standard/merge";

export type { ClassProp, RecipeIntrospection, VariantProps } from "@teacss/classes";
export { omitAttributes } from "@teacss/classes";
export * from "@teacss/preset-standard/constants";

export const cn: Merger = createMerger({
  plugins: [pluginStandard, pluginIcon],
});

let boundReciper: Reciper | undefined;

export const recipe = ((definition: unknown) => {
  boundReciper ??= createReciper({
    merge: cn,
  });
  return boundReciper(definition as never);
}) as Reciper;
