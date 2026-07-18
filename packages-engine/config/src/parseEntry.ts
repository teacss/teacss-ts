import { scanCustomBlocks, scanTopLevelAtRules } from "./scanCustom";

export interface EntrySource {
  /** The glob pattern (with any leading `!` stripped). */
  glob: string;
  /** True when the `@source` value was `!`-prefixed (an exclude). */
  exclude: boolean;
}

export interface EntryCustomDecl {
  /** Custom-property name, e.g. `--color-brand-500`. */
  property: string;
  /** Raw value text, e.g. `#0f766e` or `0 1px 2px #0001, 0 2px 4px #0001`. */
  value: string;
}

export interface EntryCustomBlock {
  /** Mode name from the prelude (`@custom dark`); undefined for the base `@custom {}`. */
  mode?: string;
  declarations: EntryCustomDecl[];
}

export interface EntryConfig {
  /** `@preset "<spec>"` specifiers, in source order. */
  presets: string[];
  /** `@source "<glob>"` entries (`!`-prefixed → exclude). */
  sources: EntrySource[];
  /** `@custom {}` / `@custom <mode> {}` blocks, in source order. */
  custom: EntryCustomBlock[];
  /** Whether a `@teacss;` placeholder is present. */
  hasTeacss: boolean;
}

/**
 * Replace `/* … *\/` comments with a space, but never inside a string — so a
 * `@preset`/`@source` mentioned in a comment is dropped, while a glob like
 * `"./src/**\/*.{ts,tsx}"` (whose `/**\/` looks like a comment) is preserved.
 */
function stripComments(css: string): string {
  let chunks: string[] | undefined;
  let chunkStart = 0;
  let quote: string | null = null;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      const commentEnd = end < 0 ? css.length : end + 2;
      (chunks ??= []).push(css.slice(chunkStart, i), " ");
      chunkStart = commentEnd;
      i = commentEnd - 1;
    }
  }
  return chunks ? `${chunks.join("")}${css.slice(chunkStart)}` : css;
}

function quotedPrelude(prelude: string): string | undefined {
  const quote = prelude[0];
  if (quote !== '"' && quote !== "'") return;
  for (let index = 1; index < prelude.length; index++) {
    const char = prelude[index];
    if (char === "\\") index++;
    else if (char === quote) return index === prelude.length - 1 ? prelude.slice(1, index) : undefined;
  }
}

/**
 * Parse the TeaCSS entry directives out of an entry CSS file. Pure and css-tree-free.
 * Comments are stripped first so
 * a `@preset`/`@source` mentioned in a comment isn't picked up. Native `@import`
 * and other CSS are ignored. Resolving the returned data (loading presets,
 * scanning sources, registering `@custom`) lives in the config/integration layer.
 */
export function parseEntry(css: string): EntryConfig {
  const clean = stripComments(css);
  const topLevelAtRules = scanTopLevelAtRules(clean);
  const presets: string[] = [];
  const sources: EntrySource[] = [];
  let hasCustom = false;
  let hasTeacss = false;

  for (const rule of topLevelAtRules) {
    if (rule.name === "custom" && rule.terminator === "block") hasCustom = true;
    else if (rule.name === "teacss" && rule.prelude === "" && rule.terminator !== "block") hasTeacss = true;

    if (rule.terminator !== ";" || (rule.name !== "preset" && rule.name !== "source")) continue;
    const value = quotedPrelude(rule.prelude)?.trim();
    if (!value) continue;
    if (rule.name === "preset") {
      presets.push(value);
      continue;
    }
    const exclude = value.startsWith("!");
    const glob = exclude ? value.slice(1) : value;
    if (glob) sources.push({ glob, exclude });
  }

  const custom: EntryCustomBlock[] = hasCustom
    ? scanCustomBlocks(clean).map(({ mode, declarations }) => ({
        mode,
        declarations: declarations.map(({ property, value }) => ({ property, value })),
      }))
    : [];

  return { presets, sources, custom, hasTeacss };
}
