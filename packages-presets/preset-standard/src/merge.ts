import { createMerger } from "@teacss/automerge";
import { conflicts } from "./conflicts";

/**
 * Pre-bound class merger for the standard vocabulary — zero-config, engine-free.
 *
 *   import { cn } from "@teacss/preset-standard/merge";
 *   cn("p:4", props.class);   // props overrides p:4
 *
 * The name `cn` is the public callable (the shadcn convention LLMs reach for);
 * the subpath stays `/merge` (descriptive). Custom presets build their own:
 * `createMerger({ conflicts })` from `@teacss/automerge`.
 */
export const cn = createMerger({ conflicts });
