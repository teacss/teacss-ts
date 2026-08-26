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
  /**
   * Mode name from the prelude (`@custom dark`); undefined for the base
   * `@custom {}`. On a theme variant block, the `dark` sub-block mode.
   */
  mode?: string;
  /** Theme variant name from a `@custom theme <name> [dark]` prelude. */
  theme?: string;
  declarations: EntryCustomDecl[];
}

/** A `@custom` prelude, interpreted: base block, mode block, theme variant block, or invalid. */
export type CustomPrelude = { kind: "base" } | { kind: "mode"; mode: string } | { kind: "theme"; theme: string; mode?: "dark" } | { kind: "invalid" };

const THEME_NAME_RE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

/**
 * Interpret a `@custom` prelude. The `theme` leading word claims the theme
 * variant grammar (`theme <name>` / `theme <name> dark`, kebab names, `dark` /
 * `light` reserved); anything else `theme`-led is invalid and its block must
 * register nothing. Non-`theme` preludes keep their historic meaning: the
 * whole prelude is the mode name. Shared by `parseEntry` and `diagnoseCustom`
 * so the build and the editor agree on which blocks are alive.
 */
export function parseCustomPrelude(prelude: string | undefined): CustomPrelude {
  if (!prelude) return { kind: "base" };
  const words = prelude.split(/\s+/);
  if (words[0] !== "theme") return { kind: "mode", mode: prelude };
  const name = words[1];
  if (!name || !THEME_NAME_RE.test(name) || name === "dark" || name === "light") return { kind: "invalid" };
  if (words.length === 2) return { kind: "theme", theme: name };
  if (words.length === 3 && words[2] === "dark") return { kind: "theme", theme: name, mode: "dark" };
  return { kind: "invalid" };
}

export interface EntryShortcut {
  /** Shortcut class name, e.g. `popup-surface`. */
  name: string;
  /** The shortcut's token expansion, e.g. `p:1 rd:2x bg-color:gray-200@hover`. */
  expansion: string;
}

export interface EntryConfig {
  /** `@preset "<spec>"` specifiers, in source order. */
  presets: string[];
  /** `@source "<glob>"` entries (`!`-prefixed → exclude). */
  sources: EntrySource[];
  /** `@custom {}` / `@custom <mode> {}` blocks, in source order. */
  custom: EntryCustomBlock[];
  /** `@shortcut <name> "<expansion>"` entries, in source order. */
  shortcuts: EntryShortcut[];
  /** `@safelist "<tokens>"` quoted token lists, in source order. */
  safelist: string[];
  /** Whether a `@teacss;` placeholder is present. */
  hasTeacss: boolean;
}

/** Replace `/* … *\/` comments with a space, but never inside a string. */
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
 * The scanner ignores directive-shaped comments while declaration comments are
 * removed only from returned `@custom` values. Native `@import` and other CSS
 * are ignored. Resolving the returned data (loading presets, scanning sources,
 * registering `@custom`) lives in the config/integration layer.
 */
export function parseEntry(css: string): EntryConfig {
  const topLevelAtRules = scanTopLevelAtRules(css);
  const presets: string[] = [];
  const sources: EntrySource[] = [];
  const shortcuts: EntryShortcut[] = [];
  const safelist: string[] = [];
  let hasCustom = false;
  let hasTeacss = false;

  for (const rule of topLevelAtRules) {
    if (rule.name === "custom" && rule.terminator === "block") hasCustom = true;
    else if (rule.name === "teacss" && rule.prelude === "" && rule.terminator !== "block") hasTeacss = true;

    if (rule.terminator !== ";") continue;
    if (rule.name === "shortcut") {
      // `@shortcut <name> "<expansion>";` — name is a bare class (no `:`, no
      // quotes: a `property:value` shape could silently shadow a built-in
      // utility), expansion is the quoted token list it stands for.
      const spaceIndex = rule.prelude.search(/\s/);
      if (spaceIndex <= 0) continue;
      const name = rule.prelude.slice(0, spaceIndex);
      if (!/^[A-Za-z_][\w-]*$/.test(name)) continue;
      const expansion = quotedPrelude(rule.prelude.slice(spaceIndex).trimStart())?.trim();
      if (expansion) shortcuts.push({ name, expansion });
      continue;
    }
    if (rule.name !== "preset" && rule.name !== "source" && rule.name !== "safelist") continue;
    const value = quotedPrelude(rule.prelude)?.trim();
    if (!value) continue;
    if (rule.name === "preset") {
      presets.push(value);
      continue;
    }
    if (rule.name === "safelist") {
      safelist.push(value);
      continue;
    }
    const exclude = value.startsWith("!");
    const glob = exclude ? value.slice(1) : value;
    if (glob) sources.push({ glob, exclude });
  }

  const custom: EntryCustomBlock[] = hasCustom
    ? scanCustomBlocks(css).flatMap(({ mode, declarations }) => {
        const prelude = parseCustomPrelude(mode);
        if (prelude.kind === "invalid") return [];
        return [
          {
            mode: prelude.kind === "base" ? undefined : prelude.mode,
            ...(prelude.kind === "theme" ? { theme: prelude.theme } : {}),
            declarations: declarations.map(({ property, value }) => ({ property, value: stripComments(value).trim() })),
          },
        ];
      })
    : [];

  return { presets, sources, custom, shortcuts, safelist, hasTeacss };
}
