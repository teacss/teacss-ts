import { expandClassGroups, resolveConfig, splitClassTokens, type UserConfig } from "@teacss/core";
import { customToTheme } from "./customToTheme";
import { expandEntryImports } from "./expandEntryImports";
import { parseEntry } from "./parseEntry";
import { resolvePresetGraph } from "./resolvePresets";

export interface ResolveEntryResult {
  /** UserConfig assembled from the entry — feed straight to `createGenerator`. */
  config: UserConfig;
  /** `@custom` var names that didn't register (decision 11 — for diagnostics/warnings). */
  unknown: string[];
  /** Whether the entry has a `@teacss;` placeholder. */
  hasTeacss: boolean;
  /** Absolute same-package modules behind local relative or absolute preset specifiers. */
  sources: string[];
}

/** The theme's scale-namespace keys (drops `modes` / `defaultMode` and any non-object). */
function scaleKeys(theme: Record<string, unknown>): string[] {
  return Object.keys(theme).filter((k) => k !== "modes" && k !== "defaultMode" && theme[k] != null && typeof theme[k] === "object");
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
 * `base` is the entry file's directory (for `@preset` relative specifiers and
 * `@import` resolution).
 */
export async function resolveEntryConfig(entryCss: string, base: string): Promise<ResolveEntryResult> {
  const imports = expandEntryImports(entryCss, base);
  const entry = parseEntry(imports.css);

  const resolvedPresets = entry.presets.length ? await resolvePresetGraph(entry.presets, base) : { presets: [], sources: [] };
  const presets = resolvedPresets.presets;

  // Discover the theme's scale namespaces from the resolved presets, then map
  // @custom into a theme patch (deep-merged by the generator).
  const probe = await resolveConfig({ presets });
  const themeKeys = scaleKeys(probe.theme as Record<string, unknown>);
  const { theme, unknown } = customToTheme(entry.custom, themeKeys);

  const filesystem = [...entry.sources.filter((s) => !s.exclude).map((s) => s.glob), ...entry.sources.filter((s) => s.exclude).map((s) => `!${s.glob}`)];

  const shortcuts = Object.fromEntries(entry.shortcuts.map(({ name, expansion }) => [name, expansion]));

  const safelist = [...new Set(entry.safelist.flatMap((tokens) => splitClassTokens(expandClassGroups(tokens))))];

  return {
    // No `@source` leaves `content` undeclared so integrations keep their
    // default-glob implicit source discovery — an empty `filesystem` array
    // would silently scan nothing.
    config: { presets, theme, ...(entry.sources.length ? { content: { filesystem } } : {}), ...(entry.shortcuts.length ? { shortcuts } : {}), ...(safelist.length ? { safelist } : {}) } as UserConfig,
    unknown,
    // The insertion point belongs to the entry file itself — a stray bare
    // `@teacss` inside an imported file must not flip it.
    hasTeacss: imports.files.length === 0 ? entry.hasTeacss : parseEntry(entryCss).hasTeacss,
    sources: [...imports.files, ...resolvedPresets.sources],
  };
}
