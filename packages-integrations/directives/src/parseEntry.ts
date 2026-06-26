import type { Atrule, CssNode } from "css-tree";
import { parse, walk } from "css-tree";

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

function unquote(value: string): string {
  return value.trim().replace(/^(['"])([\s\S]*)\1$/, "$2");
}

/** The raw text inside an at-rule's `{ … }` block, or null when it has none. */
function blockInner(css: string, atrule: Atrule): string | null {
  const loc = atrule.block?.loc;
  return loc ? css.slice(loc.start.offset + 1, loc.end.offset - 1) : null;
}

/**
 * Parse the TeaCSS entry directives out of an entry CSS file. Pure — no
 * resolution (no module import, no filesystem, no async). Native `@import` and
 * any other CSS are ignored. Resolving the returned data (loading presets,
 * scanning sources, registering `@custom` into the theme) lives in the
 * integration layer.
 */
export function parseEntry(css: string): EntryConfig {
  const presets: string[] = [];
  const sources: EntrySource[] = [];
  const custom: EntryCustomBlock[] = [];
  const recipes: EntryRecipe[] = [];
  let hasTeacss = false;

  let ast: CssNode;
  try {
    ast = parse(css, { parseAtrulePrelude: false, positions: true });
  } catch {
    return { presets, sources, custom, recipes, hasTeacss };
  }

  walk(ast, (node) => {
    if (node.type !== "Atrule") return;
    const atrule = node as Atrule;
    const prelude = atrule.prelude && atrule.prelude.type === "Raw" ? atrule.prelude.value.trim() : "";

    switch (atrule.name) {
      case "preset": {
        const spec = unquote(prelude);
        if (spec) presets.push(spec);
        break;
      }
      case "source": {
        let glob = unquote(prelude);
        const exclude = glob.startsWith("!");
        if (exclude) glob = glob.slice(1);
        if (glob) sources.push({ glob, exclude });
        break;
      }
      case "teacss":
        hasTeacss = true;
        break;
      case "custom": {
        custom.push({ mode: prelude || undefined, declarations: parseCustomBlock(css, atrule) });
        break;
      }
      case "recipe": {
        if (prelude) recipes.push({ name: prelude, tokens: parseRecipeTokens(css, atrule) });
        break;
      }
    }
  });

  return { presets, sources, custom, recipes, hasTeacss };
}

/** Collect the `@apply` tokens inside a `@recipe {}` block, space-joined. */
function parseRecipeTokens(css: string, atrule: Atrule): string {
  const inner = blockInner(css, atrule);
  if (inner == null) return "";

  const tokens: string[] = [];
  try {
    const ast = parse(inner, { context: "stylesheet", parseAtrulePrelude: false, positions: true });
    walk(ast, (node) => {
      if (node.type === "Atrule" && node.name === "apply" && node.prelude?.type === "Raw") {
        const value = unquote(node.prelude.value.trim());
        if (value) tokens.push(value);
      }
    });
  } catch {
    // Malformed block — surface nothing rather than throwing.
  }
  return tokens.join(" ").trim();
}

/**
 * Pull the `--x: v` declarations out of a `@custom {}` block. The block body is
 * re-parsed as a declaration list so the result is robust regardless of how
 * css-tree treats the unknown at-rule's block.
 */
function parseCustomBlock(css: string, atrule: Atrule): EntryCustomDecl[] {
  const inner = blockInner(css, atrule);
  if (inner == null) return [];

  const declarations: EntryCustomDecl[] = [];
  try {
    const declAst = parse(inner, { context: "declarationList", positions: true });
    walk(declAst, (node) => {
      if (node.type !== "Declaration") return;
      const value = node.value.loc ? inner.slice(node.value.loc.start.offset, node.value.loc.end.offset).trim() : "";
      declarations.push({ property: node.property, value });
    });
  } catch {
    // Malformed block — surface nothing rather than throwing.
  }
  return declarations;
}
