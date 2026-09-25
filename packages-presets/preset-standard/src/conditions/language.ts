import type { ConditionResolver } from "@teacss/core";

/** Exact root HTML language, independent of descendant lang and theme/mode regions. */
export const languageConditionResolver: ConditionResolver = (condition) => {
  if (condition.kind !== "named" || !condition.value.startsWith("lang-")) return undefined;
  const tag = condition.value.slice(5);
  // Basic language-range shape without wildcards; not registry/BCP 47 validation.
  // The final negative lookahead requires the true end, including after newlines.
  if (!/^[A-Za-z]{1,8}(?:-[A-Za-z0-9]{1,8})*(?![\s\S])/.test(tag)) return undefined;
  const root = `:where(html:root)[lang="${tag.toLowerCase()}" i]`;
  return { suffix: `:is(${root},${root} *)` };
};
