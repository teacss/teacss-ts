import { createMerger, MERGE_OPAQUE, type Merger, type MergerPlugin } from "@teacss/classes";
import { isCanonicalIconValue } from "./syntax";

/** Merger metadata for the canonical `icon:<collection>-<name>` vocabulary. */
export const iconMergePlugin: MergerPlugin = {
  name: "@teacss/preset-icons/merge",
  conflicts: {
    keywords: {},
    overlaps: { icon: "@teacss/preset-icons:icon" },
  },
  group(token) {
    if (token.prefix !== "icon") return null;
    return !token.keyword && isCanonicalIconValue(token.value) ? null : MERGE_OPAQUE;
  },
};

let iconMerger: Merger | undefined;

/** Lazily initialized merger bound only to the canonical icon vocabulary. */
export const cn = ((...inputs: unknown[]) => {
  const merger = (iconMerger ??= createMerger({ plugins: [iconMergePlugin] }));
  return merger(...(inputs as Parameters<Merger>));
}) as Merger;
