import { h } from "@teacss/rule-helpers";

export { decodeArbitraryValue, isBareDashedIdentifier } from "@teacss/rule-helpers";

export function isCssVariableToken(value: string): boolean {
  return h.cssvar(value) != null;
}
