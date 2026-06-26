import { createGenerator, type UserConfig } from "@teacss/core";
import { customToTheme } from "./customToTheme";
import { parseEntry } from "./parseEntry";
import { resolvePresets } from "./resolvePresets";

export interface ResolveEntryResult {
  /** UserConfig assembled from the entry — feed straight to `createGenerator`. */
  config: UserConfig;
  /** `@custom` var names that didn't register (decision 11 — for diagnostics/warnings). */
  unknown: string[];
  /** Whether the entry has a `@teacss;` placeholder. */
  hasTeacss: boolean;
}

/** The theme's scale-namespace keys (drops `modes` / `defaultMode` and any non-object). */
function scaleKeys(theme: Record<string, unknown>): string[] {
  return Object.keys(theme).filter((k) => k !== "modes" && k !== "defaultMode" && theme[k] != null && typeof theme[k] === "object");
}

/**
 * Resolve a CSS entry into a `UserConfig` — the single source every integration
 * uses. `@preset` → presets (implicit default preset-standard when none, imported
 * lazily); `@source` → `content.filesystem` (`!`-prefixed = exclude); `@custom` →
 * a theme patch; `@recipe` → shortcuts. Pure config, no generation. `base` is the
 * entry file's directory (for `@preset` relative specifiers).
 */
export async function resolveEntryConfig(entryCss: string, base: string): Promise<ResolveEntryResult> {
  const entry = parseEntry(entryCss);

  const presets = entry.presets.length ? await resolvePresets(entry.presets, base) : [(await import("@teacss/preset-standard")).presetStandard()];

  // Discover the theme's scale namespaces from the resolved presets, then map
  // @custom into a theme patch (deep-merged by the generator).
  const probe = await createGenerator({ presets });
  const themeKeys = scaleKeys(probe.config.theme as Record<string, unknown>);
  const { theme, unknown } = customToTheme(entry.custom, themeKeys);

  const shortcuts = Object.fromEntries(entry.recipes.filter((r) => r.tokens).map((r) => [r.name, r.tokens]));
  const filesystem = [...entry.sources.filter((s) => !s.exclude).map((s) => s.glob), ...entry.sources.filter((s) => s.exclude).map((s) => `!${s.glob}`)];

  return {
    config: { presets, theme, shortcuts, content: { filesystem } } as UserConfig,
    unknown,
    hasTeacss: entry.hasTeacss,
  };
}
