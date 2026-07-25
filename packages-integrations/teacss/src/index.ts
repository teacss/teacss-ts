// The default `teacss` entry exposes runtime class APIs.
// `cn` is pre-bound to the standard and official icon vocabularies, engine-free.
// Engine API: `teacss/core`.

import { createMerger, type Merger } from "@teacss/classes";
import { iconMergePlugin } from "@teacss/preset-icons/merge";
import { standardMergePlugin } from "@teacss/preset-standard/merge";

export type { ClassProp, VariantProps } from "@teacss/classes";
export { defineVariants } from "@teacss/classes";

export const cn: Merger = createMerger({
  plugins: [standardMergePlugin, iconMergePlugin],
});
