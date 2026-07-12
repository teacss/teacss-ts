// The default `teacss` entry is the runtime class merger — `import { cn } from "teacss"`.
// Pre-bound to the standard vocabulary, engine-free. Engine API: `teacss/core`.

import type { Merger } from "@teacss/merge";
import { cn as standardCn } from "@teacss/preset-standard/merge";

export const cn: Merger = standardCn;
