import { customToTheme, parseEntry, resolvePresets } from "@teacss/config";
import { createGenerator } from "@teacss/core";

export interface GenerateEntryOptions {
  /** Entry file directory — base for `@preset` relative specifiers and `@source` globs. */
  base: string;
  /** Read scanned content for the given include/exclude globs. Omit when `contents` is given. */
  readSources?: (includes: string[], excludes: string[]) => Promise<{ files: string[]; sources: string[] }>;
  /** Inline content to extract utilities from — skips `readSources` (tests / programmatic use). */
  contents?: string[];
}

export interface GenerateEntryResult {
  /** Generated stylesheet (preflight `:root`/mode theme vars + utilities) to splice at `@teacss`. */
  layers: string;
  /** Absolute paths scanned (for watch registration). */
  files: string[];
  /** `@custom` var names that matched no namespace / illegal step (decision 11 — for LSP diagnostics). */
  unknown: string[];
  /** Number of utilities matched. */
  matched: number;
  /** Whether the entry has a `@teacss;` placeholder. */
  hasTeacss: boolean;
  /** Whether the entry declared at least one `@preset` (false → nothing to generate; caller warns). */
  hasPreset: boolean;
}

/** The theme's scale-namespace keys (drops `modes` / `defaultMode` and any non-object). */
function scaleKeys(theme: Record<string, unknown>): string[] {
  return Object.keys(theme).filter((k) => k !== "modes" && k !== "defaultMode" && theme[k] != null && typeof theme[k] === "object");
}

/**
 * Drive generation from a CSS entry: parse its directives, resolve `@preset`,
 * register `@custom` into the theme, scan `@source` content, and generate.
 * There's no implicit default preset — an entry with no `@preset` yields no
 * utilities and reports `hasPreset: false` for the caller to warn. Returns the
 * generated layers (the theme preflight emits `:root`/mode vars from the
 * registered `@custom`) plus the scanned files and `@custom` diagnostics.
 * Splicing the layers into the entry file (replacing `@teacss`, stripping the
 * consumed directives) is the caller's job. The core engine is untouched — this
 * is integration-layer orchestration.
 */
export async function generateEntry(entryCss: string, options: GenerateEntryOptions): Promise<GenerateEntryResult> {
  const { base, readSources, contents } = options;
  const entry = parseEntry(entryCss);

  const presets = entry.presets.length ? await resolvePresets(entry.presets, base) : [];

  // Discover the theme's scale namespaces from the resolved presets, map @custom
  // into a theme patch, then re-create the generator with it deep-merged.
  const probe = await createGenerator({ presets });
  const themeKeys = scaleKeys(probe.config.theme as Record<string, unknown>);
  const { theme, unknown } = customToTheme(entry.custom, themeKeys);

  // @recipe <name> { @apply tokens } → a named shortcut → `.name{}` in the
  // shortcuts layer, emitted on-demand when `name` appears in scanned content.
  const shortcuts = Object.fromEntries(entry.recipes.filter((r) => r.tokens).map((r) => [r.name, r.tokens]));
  const generator = await createGenerator({ presets, theme, shortcuts });

  const includes = entry.sources.filter((s) => !s.exclude).map((s) => s.glob);
  const excludes = entry.sources.filter((s) => s.exclude).map((s) => s.glob);
  const { files, sources } = contents ? { files: [], sources: contents } : readSources ? await readSources(includes, excludes) : { files: [], sources: [] };

  const result = await generator.generate(sources.join("\n"));
  return { layers: result.getLayers() || "", files, unknown, matched: result.matched.size, hasTeacss: entry.hasTeacss, hasPreset: presets.length > 0 };
}
