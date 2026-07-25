import { createMerger, type Merger, type MergerPlugin } from "@teacss/classes";
import { conflicts } from "./conflicts";
import { finalizeStandardOccurrences } from "./merge/finalize";
import { groupStandardToken } from "./merge/group";
import { resolveStandardTokens } from "./merge/resolve";

export const standardMergePlugin: MergerPlugin = {
  name: "@teacss/preset-standard/merge",
  conflicts,
  group: groupStandardToken,
  finalize: finalizeStandardOccurrences,
  resolve: (earlier, later, context) => resolveStandardTokens(earlier, later, context.defaultDrop),
};

/**
 * Pre-bound class merger for the standard vocabulary — zero-config, engine-free.
 *
 * Preset-specific plugins can be composed with `createStandardMerger`; fully
 * custom mergers use `createMerger()` from `@teacss/classes`.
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
