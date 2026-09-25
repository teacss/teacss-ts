import type { ConditionResolver } from "@teacss/core";

/** Exact root HTML language, independent of descendant lang and theme/mode regions. */
export const languageConditionResolver: ConditionResolver = (condition) => {
  if (condition.kind !== "named" || !condition.value.startsWith("lang-")) return undefined;
  const tag = condition.value.slice(5);
  // Lowercase primary language codes only; no region/script or registry lookup.
  // The final negative lookahead requires the true end, including after newlines.
  if (!/^[a-z]{2,3}(?![\s\S])/.test(tag)) return undefined;
  const root = `:where(html:root)[lang="${tag}" i]`;
  return { suffix: `:is(${root},${root} *)` };
};
