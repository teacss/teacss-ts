export interface EntrySource {
  /** The glob pattern (with any leading `!` stripped). */
  glob: string;
  /** True when the `@source` value was `!`-prefixed (an exclude). */
  exclude: boolean;
}

export interface EntryCustomDecl {
  /** Custom-property name, e.g. `--color-brand-500`. */
  property: string;
  /** Raw value text, e.g. `#7c3aed` or `0 1px 2px #0001, 0 2px 4px #0001`. */
  value: string;
}

export interface EntryCustomBlock {
  /** Mode name from the prelude (`@custom dark`); undefined for the base `@custom {}`. */
  mode?: string;
  declarations: EntryCustomDecl[];
}

export interface EntryRecipe {
  /** Class name from the prelude (`@recipe btn` → `btn`), compiled to `.btn`. */
  name: string;
  /** The `@apply` tokens inside the block, space-joined (`@apply p:4 bg:red` → `p:4 bg:red`). */
  tokens: string;
}

export interface EntryConfig {
  /** `@preset "<spec>"` specifiers, in source order. */
  presets: string[];
  /** `@source "<glob>"` entries (`!`-prefixed → exclude). */
  sources: EntrySource[];
  /** `@custom {}` / `@custom <mode> {}` blocks, in source order. */
  custom: EntryCustomBlock[];
  /** `@recipe <name> { @apply … }` named-reuse blocks, in source order. */
  recipes: EntryRecipe[];
  /** Whether a `@teacss;` placeholder is present. */
  hasTeacss: boolean;
}

const PRESET_RE = /@preset\s+(['"])([^'"]*)\1/g;
const SOURCE_RE = /@source\s+(['"])([^'"]*)\1/g;
// `(?![\w-])` so `@custom`/`@recipe` don't match `@custom-media` / `@recipe-x`.
// Custom-property values and @apply tokens never contain `{`/`}`, so `[^}]*`
// safely captures the block body without a CSS parser.
const CUSTOM_RE = /@custom(?![\w-])([^{]*)\{([^}]*)\}/g;
const RECIPE_RE = /@recipe(?![\w-])([^{]*)\{([^}]*)\}/g;
const DECL_RE = /(--[A-Za-z0-9-]+)\s*:\s*([^;]*)/g;
const APPLY_RE = /@apply\s+([^;]*)/g;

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
 * Parse the TeaCSS entry directives out of an entry CSS file. Pure, css-tree-free
 * (regex-based — the entry directives are simple). Comments are stripped first so
 * a `@preset`/`@source` mentioned in a comment isn't picked up. Native `@import`
 * and other CSS are ignored. Resolving the returned data (loading presets,
 * scanning sources, registering `@custom`) lives in the config/integration layer.
 */
export function parseEntry(css: string): EntryConfig {
  const clean = stripComments(css);

  const presets: string[] = [];
  for (const m of clean.matchAll(PRESET_RE)) {
    const spec = m[2].trim();
    if (spec) presets.push(spec);
  }

  const sources: EntrySource[] = [];
  for (const m of clean.matchAll(SOURCE_RE)) {
    let glob = m[2].trim();
    const exclude = glob.startsWith("!");
    if (exclude) glob = glob.slice(1);
    if (glob) sources.push({ glob, exclude });
  }

  const custom: EntryCustomBlock[] = [];
  for (const m of clean.matchAll(CUSTOM_RE)) {
    const declarations: EntryCustomDecl[] = [];
    for (const d of m[2].matchAll(DECL_RE)) declarations.push({ property: d[1], value: d[2].trim() });
    custom.push({ mode: m[1].trim() || undefined, declarations });
  }

  const recipes: EntryRecipe[] = [];
  for (const m of clean.matchAll(RECIPE_RE)) {
    const name = m[1].trim();
    if (!name) continue;
    const tokens: string[] = [];
    for (const a of m[2].matchAll(APPLY_RE)) {
      const t = a[1].trim();
      if (t) tokens.push(t);
    }
    recipes.push({ name, tokens: tokens.join(" ") });
  }

  return { presets, sources, custom, recipes, hasTeacss: /@teacss\b/.test(clean) };
}
