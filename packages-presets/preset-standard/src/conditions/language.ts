import type { ConditionResolver } from "@teacss/core";

// RFC 5646 section 2.1 after ASCII case folding. Captures contain variants and extensions.
// No registry lookup or canonicalization: each complete tag is its own condition.
const languageTag = /^(?:[a-z]{2,3}(?:-[a-z]{3}){0,3}|[a-z]{4,8})(?:-[a-z]{4})?(?:-(?:[a-z]{2}|[0-9]{3}))?((?:-(?:[a-z0-9]{5,8}|[0-9][a-z0-9]{3}))*)((?:-[0-9a-wy-z](?:-[a-z0-9]{2,8})+)*)(?:-x(?:-[a-z0-9]{1,8})+)?(?![\s\S])/;
const privateTag = /^x(?:-[a-z0-9]{1,8})+(?![\s\S])/;
// The remaining grandfathered tags already follow the ordinary grammar.
const irregularTags = new Set(["en-gb-oed", "i-ami", "i-bnn", "i-default", "i-enochian", "i-hak", "i-klingon", "i-lux", "i-mingo", "i-navajo", "i-pwn", "i-tao", "i-tay", "i-tsu", "sgn-be-fr", "sgn-be-nl", "sgn-ch-de"]);

function hasDuplicateSubtag(sequence: string, singletonsOnly = false): boolean {
  if (!sequence) return false;
  const seen = new Set<string>();
  for (const subtag of sequence.slice(1).split("-")) {
    if (singletonsOnly && subtag.length !== 1) continue;
    if (seen.has(subtag)) return true;
    seen.add(subtag);
  }
  return false;
}

function isLanguageTag(tag: string): boolean {
  if (irregularTags.has(tag) || privateTag.test(tag)) return true;
  const match = languageTag.exec(tag);
  return !!match && !hasDuplicateSubtag(match[1]) && !hasDuplicateSubtag(match[2], true);
}

/** Exact root HTML language, independent of descendant lang and theme/mode regions. */
export const languageConditionResolver: ConditionResolver = (condition) => {
  if (condition.kind !== "named" || !condition.value.startsWith("lang-")) return undefined;
  const tag = condition.value.slice(5).replace(/[A-Z]/g, (letter) => letter.toLowerCase());
  if (!isLanguageTag(tag)) return undefined;
  const root = `:where(html:root)[lang="${tag}" i]`;
  return { suffix: `:is(${root},${root} *)` };
};
