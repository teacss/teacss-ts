import { aliasDeclarations, type EntryColorAlias, parseCustomAlias } from "./customAlias";
import { type ColorRole, isLowerKebab, isRadiusStep, parseEntryList, type RadiusStep, ROLE_DIRECTIVES, type RolePalettes } from "./entry-lists";
import { blankLineComments, type CssDialect, scanCustomBlocks, scanTopLevelAtRules, skipUnquotedUrl } from "./scanCustom";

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
  /** A statement's identity and original source, alongside its expansion. */
  alias?: EntryColorAlias;
  /** Mode name, or undefined for the base block. */
  mode?: string;
  declarations: EntryCustomDecl[];
}

/** A `@custom` block names one lowercase kebab-case mode, or none for the base values. */
export type CustomPrelude = { kind: "base" } | { kind: "mode"; mode: string } | { kind: "invalid" };

export function parseCustomPrelude(prelude: string | undefined): CustomPrelude {
  if (!prelude) return { kind: "base" };
  return isLowerKebab(prelude) ? { kind: "mode", mode: prelude } : { kind: "invalid" };
}

export interface EntryShortcut {
  /** Shortcut class name, e.g. `popup-surface`. */
  name: string;
  /** The shortcut's token expansion, e.g. `p:1 rd:2x bg-color:gray-200@hover`. */
  expansion: string;
}

export interface EntryConfig {
  /** `@presets "<spec>"` specifiers, in source order. */
  presets: string[];
  /** Explicit selectable physical palettes, only present for declared roles. */
  rolePalettes?: RolePalettes;
  /** The `@radius` step: `medium` when none is written or the step is invalid, the last one when several are. */
  radius: RadiusStep;
  /** `@source "<glob>"` entries (`!`-prefixed → exclude). */
  sources: EntrySource[];
  /** Custom blocks and expanded alias statements, in source order. */
  custom: EntryCustomBlock[];
  /** `@shortcut <name> "<expansion>"` entries, in source order. */
  shortcuts: EntryShortcut[];
  /** `@safelist "<tokens>"` quoted token lists, in source order. */
  safelist: string[];
  /** Whether a `@teacss;` placeholder is present. */
  hasTeacss: boolean;
}

/** Replace `/* … *\/` comments with a space, but never inside a string or an unquoted `url()`. */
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
    } else if (c === "\\") {
      i++;
    } else if (skipUnquotedUrl(css, i) > i) {
      i = skipUnquotedUrl(css, i) - 1;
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
export function parseEntry(source: string, /** @internal Original source identity for diagnostics. */ file?: string, dialect: CssDialect = "css"): EntryConfig {
  const css = dialect === "css" ? source : blankLineComments(source, dialect);
  const topLevelAtRules = scanTopLevelAtRules(css, false, dialect);
  const presets: string[] = [];
  const rolePalettes: RolePalettes = {};
  const sources: EntrySource[] = [];
  const shortcuts: EntryShortcut[] = [];
  const safelist: string[] = [];
  const customEntries: { start: number; block: EntryCustomBlock }[] = [];
  let radius: RadiusStep = "medium";
  let hasTeacss = false;

  for (const rule of topLevelAtRules) {
    if (rule.name === "teacss" && rule.prelude === "" && rule.terminator !== "block") hasTeacss = true;

    if (rule.name === "radius" && (rule.terminator === ";" || rule.terminator === "eof")) {
      radius = isRadiusStep(rule.prelude) ? rule.prelude : "medium";
      continue;
    }
    if (rule.terminator !== ";") continue;
    if (rule.name === "custom") {
      const alias = parseCustomAlias(css, rule, file);
      if (alias) customEntries.push({ start: rule.start, block: { alias, declarations: aliasDeclarations(alias) } });
      continue;
    }
    if ((ROLE_DIRECTIVES as readonly string[]).includes(rule.name)) {
      try {
        const role = rule.name as ColorRole;
        const items = parseEntryList(rule.prelude);
        rolePalettes[role] = [...new Set([...(rolePalettes[role] ?? []), ...items])].sort();
      } catch {
        // Shared entry diagnostics report the invalid list.
      }
      continue;
    }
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
    if (rule.name !== "presets" && rule.name !== "source" && rule.name !== "safelist") continue;
    const value = quotedPrelude(rule.prelude)?.trim();
    if (!value) continue;
    if (rule.name === "presets") {
      try {
        presets.push(...parseEntryList(rule.prelude));
      } catch {
        // diagnoseEntry reports malformed configuration without breaking editor recovery.
      }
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

  customEntries.push(
    ...scanCustomBlocks(css, dialect).flatMap(({ start, mode, declarations }) => {
      const prelude = parseCustomPrelude(mode);
      if (prelude.kind === "invalid") return [];
      return [
        {
          start,
          block: {
            mode: prelude.kind === "base" ? undefined : prelude.mode,
            declarations: declarations.map(({ property, value }) => ({ property, value: stripComments(value).trim() })),
          },
        },
      ];
    }),
  );
  const custom = customEntries.sort((a, b) => a.start - b.start).map(({ block }) => block);

  return { presets, ...(Object.keys(rolePalettes).length ? { rolePalettes } : {}), radius, sources, custom, shortcuts, safelist, hasTeacss };
}
