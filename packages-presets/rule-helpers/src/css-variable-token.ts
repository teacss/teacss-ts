import { h } from "./standard-value-handler";

export function isCssVariableToken(value: string): boolean {
  return h.cssvar(value) != null;
}
