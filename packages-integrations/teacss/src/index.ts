// The default `teacss` entry is the runtime class merger — `import { cn } from "teacss"`.
// Pre-bound to the standard and official icon vocabularies, engine-free.
// Engine API: `teacss/core`.

import { createMerger, type Merger } from "@teacss/classes";
import { iconMergePlugin } from "@teacss/preset-icons/merge";
import { standardMergePlugin } from "@teacss/preset-standard/merge";

export const cn: Merger = createMerger({
  plugins: [standardMergePlugin, iconMergePlugin],
});
