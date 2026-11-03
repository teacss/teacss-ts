import type { VariantHandler } from "@teacss/core";
import { notLastChildSelector } from "@teacss/rule-helpers";

/** Owned children, after the conditions: the wrapper also zeroes a group, peer or `in-*` prefix. */
export const notLastChildVariant: VariantHandler = {
  handle: (input, next) => next({ ...input, prefix: "", selector: notLastChildSelector(`${input.prefix}${input.selector}`) }),
  order: 1,
};
