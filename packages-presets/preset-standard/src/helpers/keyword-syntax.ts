import { h } from "@teacss/rule-helpers";
import { splitTopLevelCommas } from "./css-value-syntax";

export function resolveKeyword(value: string, allowed: ReadonlySet<string>): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  return allowed.has(candidate) ? candidate : undefined;
}

export function resolveKeywordList(value: string, allowed: ReadonlySet<string>): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  if (allowed.has(value)) return value;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return;
  const items = splitTopLevelCommas(arbitrary);
  return items.length > 0 && items.every((item) => allowed.has(item)) ? arbitrary : undefined;
}

export function isCssString(value: string): boolean {
  return /^(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')$/.test(value);
}
