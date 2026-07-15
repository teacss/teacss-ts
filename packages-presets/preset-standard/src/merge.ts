import { createMerger, type Merger, type MergerPlugin } from "@teacss/merge";
import { standardMergePlugin } from "./merge-plugin";

export { standardMergePlugin } from "./merge-plugin";

/**
 * Pre-bound class merger for the standard vocabulary — zero-config, engine-free.
 *
 *   import { cn } from "@teacss/preset-standard/merge";
 *   cn("p:4", props.class);   // props overrides p:4
 *
 * The name `cn` is the public callable (the shadcn convention LLMs reach for);
 * the subpath stays `/merge` (descriptive). Preset-specific plugins can be
 * composed with `createStandardMerger`; fully custom mergers use
 * `createMerger()` from `@teacss/merge`.
 */
export interface StandardMergerOptions {
  readonly plugins?: readonly MergerPlugin[];
}

export function createStandardMerger(options: StandardMergerOptions = {}): Merger {
  return createMerger({ plugins: [standardMergePlugin, ...(options.plugins ?? [])] });
}

let standardMerger: Merger | undefined;

export const cn = ((...inputs: unknown[]) => {
  const merge = (standardMerger ??= createStandardMerger());
  return merge(...(inputs as Parameters<Merger>));
}) as Merger;
