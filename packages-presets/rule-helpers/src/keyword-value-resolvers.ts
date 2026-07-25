import { splitTopLevelCommas } from "./css-syntax";
import { h } from "./standard-value-handler";

export function resolveKeyword(value: string, allowed: ReadonlySet<string>): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  return h.global(candidate) ?? (allowed.has(candidate) ? candidate : undefined);
}

export function resolveKeywordList(value: string, allowed: ReadonlySet<string>): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  if (allowed.has(value)) return value;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return;
  const global = h.global(arbitrary);
  if (global != null) return global;
  const items = splitTopLevelCommas(arbitrary);
  return items.length > 0 && items.every((item) => allowed.has(item)) ? arbitrary : undefined;
}
