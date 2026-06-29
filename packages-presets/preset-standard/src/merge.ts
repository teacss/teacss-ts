import type { Merger } from "@teacss/core/merge";
import { createMerger } from "@teacss/core/merge";
import { conflicts } from "./conflicts";
import { standardMergePlugin } from "./merge-plugin";

/**
 * Pre-bound class merger for the standard vocabulary — zero-config, engine-free.
 *
 *   import { cn } from "@teacss/preset-standard/merge";
 *   cn("p:4", props.class);   // props overrides p:4
 *
 * The name `cn` is the public callable (the shadcn convention LLMs reach for);
 * the subpath stays `/merge` (descriptive). Custom presets build their own
 * runtime mergers with `createMerger({ conflicts })` from `@teacss/core/merge`.
 */
let standardMerger: Merger | undefined;

export const cn = ((...inputs: unknown[]) => {
  const merge = (standardMerger ??= createMerger({ conflicts, plugins: [standardMergePlugin] }));
  return merge(...(inputs as Parameters<Merger>));
}) as Merger;
