// The default `teacss` entry is the runtime class merger — `import { cn } from "teacss"`.
// Pre-bound to the standard and official icon vocabularies, engine-free.
// Engine API: `teacss/core`.

import type { Merger } from "@teacss/merge";
import { iconMergePlugin } from "@teacss/preset-icons/merge";
import { createStandardMerger } from "@teacss/preset-standard/merge";

export const cn: Merger = createStandardMerger({ plugins: [iconMergePlugin] });
