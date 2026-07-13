import { scanCustomBlocks, scanQuotedDirectives, scanTopLevelAtRules } from "./scanCustom";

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
  let out = "";
  let quote: string | null = null;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (quote) {
      out += c;
      if (c === "\\") out += css[++i] ?? "";
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
      out += c;
    } else if (c === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      out += " ";
      i = end < 0 ? css.length : end + 1;
    } else {
      out += c;
    }
  }
  return out;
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

  const presets = scanQuotedDirectives(clean, "@preset")
    .map((spec) => spec.trim())
    .filter(Boolean);

  const sources: EntrySource[] = [];
  for (const source of scanQuotedDirectives(clean, "@source")) {
    let glob = source.trim();
    const exclude = glob.startsWith("!");
    if (exclude) glob = glob.slice(1);
    if (glob) sources.push({ glob, exclude });
  }

  const custom: EntryCustomBlock[] = scanCustomBlocks(clean).map(({ mode, declarations }) => ({
    mode,
    declarations: declarations.map(({ property, value }) => ({ property, value })),
  }));

  const hasTeacss = topLevelAtRules.some((rule) => rule.name === "teacss" && rule.prelude === "" && rule.terminator !== "block");
  return { presets, sources, custom, hasTeacss };
}
