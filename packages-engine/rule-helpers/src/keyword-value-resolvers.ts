import { h } from "./standard-value-handler";

export function resolveKeyword(value: string, allowed: ReadonlySet<string>): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return arbitrary;
  return allowed.has(value) ? value : undefined;
}

export function resolveKeywordList(value: string, allowed: ReadonlySet<string>): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  if (allowed.has(value)) return value;
  return h.bracket(value);
}
