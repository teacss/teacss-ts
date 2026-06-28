import { toClassString } from "./clsx";
import { mergeTokens } from "./merge";
import { expandGroups } from "./parse";
import type { ClassValue, CnOptions } from "./types";

export interface Cn {
  (strings: TemplateStringsArray, ...exprs: ClassValue[]): string;
  (...inputs: ClassValue[]): string;
}

function isTemplateStringsArray(x: unknown): x is TemplateStringsArray {
  return Array.isArray(x) && Object.hasOwn(x, "raw");
}

/** Build a `cn` bound to a conflict table / overlap mode / plugins / cache. */
export function createCn(options: CnOptions = {}): Cn {
  const { conflicts, plugins = [] } = options;
  const overlap = options.overlap ?? "precise";
  const max = options.cache === false ? 0 : (options.cache?.max ?? 1500);
  const cache = max > 0 ? new Map<string, string>() : null;

  function run(input: string): string {
    if (cache) {
      const hit = cache.get(input);
      if (hit !== undefined) {
        cache.delete(input); // refresh LRU recency
        cache.set(input, hit);
        return hit;
      }
    }
    const tokens = expandGroups(input).split(/\s+/).filter(Boolean);
    const out = mergeTokens(tokens, conflicts, overlap, plugins).join(" ");
    if (cache) {
      cache.set(input, out);
      if (cache.size > max) cache.delete(cache.keys().next().value as string);
    }
    return out;
  }

  function cn(...args: unknown[]): string {
    const first = args[0];
    if (isTemplateStringsArray(first)) {
      // Tagged-template form: interleave the static strings with the expressions.
      const exprs = args.slice(1) as ClassValue[];
      const inputs: ClassValue[] = [];
      for (let i = 0; i < first.length; i++) {
        inputs.push(first[i]);
        if (i < exprs.length) inputs.push(exprs[i]);
      }
      return run(toClassString(inputs));
    }
    return run(toClassString(args as ClassValue[]));
  }
  return cn as Cn;
}

/** Zero-config `cn` (structural merge only — no keyword/overlap tables). */
export const cn = createCn();
