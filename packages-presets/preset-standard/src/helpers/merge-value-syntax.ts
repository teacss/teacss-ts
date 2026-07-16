export { decodeArbitraryValue, isBareDashedIdentifier } from "@teacss/rule-helpers";

export function isCssVariableToken(value: string): boolean {
  if (!/^\$[^\s'"`;{}]/.test(value)) return false;
  const body = value.slice(1);
  const separator = body.indexOf("|");
  const name = separator === -1 ? body : body.slice(0, separator);
  const fallback = separator === -1 ? undefined : body.slice(separator + 1);
  return Boolean(name && !/[,\s'"`;{}]/.test(name) && (separator === -1 || fallback));
}
