import { readFileSync } from "node:fs";
import { expandClassGroups, resolveConfig, splitClassTokens, type UserConfig } from "@teacss/core";
import { glob } from "tinyglobby";
import { customToTheme } from "./customToTheme";
import { expandEntryImports } from "./expandEntryImports";
import { type EntryShortcut, type EntrySource, parseEntry } from "./parseEntry";
import { resolvePresetGraph } from "./resolvePresets";

export interface ResolveEntryResult {
  /** UserConfig assembled from the entry — feed straight to `createGenerator`. */
  config: UserConfig;
  /** `@custom` var names that didn't register (decision 11 — for diagnostics/warnings). */
  unknown: string[];
  /** Whether the entry has a `@teacss;` placeholder. */
  hasTeacss: boolean;
  /** Absolute files that drive this config: followed `@import`s, `@source`-matched `.css`, and local preset modules. */
  sources: string[];
}

/** The theme's scale-namespace keys (drops `modes` / `defaultMode` and any non-object). */
function scaleKeys(theme: Record<string, unknown>): string[] {
  return Object.keys(theme).filter((k) => k !== "modes" && k !== "defaultMode" && theme[k] != null && typeof theme[k] === "object");
}

interface SourceShortcutScan {
  /** `@shortcut` declarations from matched `.css` files, in visit order. */
  shortcuts: EntryShortcut[];
  /** Absolute paths of every matched `.css` file (for watch invalidation). */
  files: string[];
}

/**
 * Scan `.css` files matched by the entry's `@source` globs for `@shortcut`
 * declarations. Explicit `@source` globs are authoritative (no implicit
 * ignores, like the integrations' content scan); `!`-excluded globs apply,
 * and non-`.css` matches and files already inlined by `@import` are skipped.
 * Files are visited in sorted path order, so within the scan a later path
 * wins a name conflict. Every matched `.css` file is reported — one with no
 * `@shortcut` today can gain one later, so watchers must cover them all.
 */
async function scanSourceShortcuts(sources: EntrySource[], base: string, inlined: string[]): Promise<SourceShortcutScan> {
  const includes = sources.filter((s) => !s.exclude).map((s) => s.glob);
  if (includes.length === 0) return { shortcuts: [], files: [] };
  const ignore = sources.filter((s) => s.exclude).map((s) => s.glob);
  const matched = await glob(includes, { cwd: base, absolute: true, ignore, expandDirectories: false });
  const skip = new Set(inlined);
  const files = matched.filter((file) => file.endsWith(".css") && !skip.has(file)).sort();
  const shortcuts: EntryShortcut[] = [];
  for (const file of files) {
    let css: string;
    try {
      css = readFileSync(file, "utf8");
    } catch {
      continue; // raced deletion — the next resolve settles it
    }
    if (css.includes("@shortcut")) shortcuts.push(...parseEntry(css).shortcuts);
  }
  return { shortcuts, files };
}

/**
 * Resolve a CSS entry into a `UserConfig` — the single source every integration
 * uses. `@preset` → presets (no implicit default — an entry with no `@preset`
 * gets no presets, and the caller warns); `@source` → `content.filesystem`
 * (`!`-prefixed = exclude); `@custom` → a theme patch; `@shortcut` → custom
 * shortcuts (later declarations of the same name win); `@safelist` → safelist
 * tokens (group syntax expands, duplicates collapse).
 * Unconditional local `@import` statements are followed first, so entry
 * directives in imported CSS files take effect at the import's position and
 * the imported files join `sources` for watch invalidation.
 * `.css` files matched by `@source` also register their `@shortcut`
 * declarations (only `@shortcut` — other entry directives stay entry/import
 * scoped): they resolve before the entry's own text, so the entry and its
 * `@import`s win name conflicts, and the matched files join `sources`.
 * `base` is the entry file's directory (for `@preset` relative specifiers and
 * `@import` resolution).
 */
export async function resolveEntryConfig(entryCss: string, base: string): Promise<ResolveEntryResult> {
  const imports = expandEntryImports(entryCss, base);
  const entry = parseEntry(imports.css);

  const [resolvedPresets, sourceScan] = await Promise.all([entry.presets.length ? resolvePresetGraph(entry.presets, base) : { presets: [], sources: [] }, scanSourceShortcuts(entry.sources, base, imports.files)]);
  const presets = resolvedPresets.presets;

  // Discover the theme's scale namespaces from the resolved presets, then map
  // @custom into a theme patch (deep-merged by the generator).
  const probe = await resolveConfig({ presets });
  const themeKeys = scaleKeys(probe.theme as Record<string, unknown>);
  const { theme, unknown } = customToTheme(entry.custom, themeKeys);

  const filesystem = [...entry.sources.filter((s) => !s.exclude).map((s) => s.glob), ...entry.sources.filter((s) => s.exclude).map((s) => `!${s.glob}`)];

  // Source-scanned shortcuts resolve first so the entry (and its @imports) win
  // name conflicts over `@source`-matched `.css` declarations.
  const shortcutDecls = [...sourceScan.shortcuts, ...entry.shortcuts];
  const shortcuts = Object.fromEntries(shortcutDecls.map(({ name, expansion }) => [name, expansion]));

  const safelist = [...new Set(entry.safelist.flatMap((tokens) => splitClassTokens(expandClassGroups(tokens))))];

  return {
    // No `@source` leaves `content` undeclared so integrations keep their
    // default-glob implicit source discovery — an empty `filesystem` array
    // would silently scan nothing.
    config: { presets, theme, ...(entry.sources.length ? { content: { filesystem } } : {}), ...(shortcutDecls.length ? { shortcuts } : {}), ...(safelist.length ? { safelist } : {}) } as UserConfig,
    unknown,
    // The insertion point belongs to the entry file itself — a stray bare
    // `@teacss` inside an imported file must not flip it.
    hasTeacss: imports.files.length === 0 ? entry.hasTeacss : parseEntry(entryCss).hasTeacss,
    sources: [...imports.files, ...sourceScan.files, ...resolvedPresets.sources],
  };
}
