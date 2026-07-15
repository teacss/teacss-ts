import type { MergerPlugin } from "@teacss/merge";
import { isCanonicalIconValue } from "./syntax";

/** Merger metadata for the canonical `icon:<collection>-<name>` vocabulary. */
export const iconMergePlugin: MergerPlugin = {
  name: "@teacss/preset-icons/merge",
  group(token) {
    if (token.prefix !== "icon" || isCanonicalIconValue(token.value)) return null;
    return `icon:invalid:${token.raw}`;
  },
};
