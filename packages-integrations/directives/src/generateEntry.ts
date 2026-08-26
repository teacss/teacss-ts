import { resolveEntryConfig } from "@teacss/config";
import { createGenerator } from "@teacss/core";
import { generateSources } from "@teacss/runtime/source-generation";

export interface GenerateEntryOptions {
  /** Entry file directory — base for `@preset` relative specifiers and `@source` globs. */
  base: string;
  /** Entry filename, when known, so local `@import` cycles include the root identity. */
  entryFile?: string;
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
  /** `@custom theme` var names overriding no declared base value (not registered — for diagnostics). */
  undeclared: string[];
  /** Number of utilities matched. */
  matched: number;
  /** Whether the entry has a `@teacss;` placeholder. */
  hasTeacss: boolean;
  /** Whether the entry declared at least one `@preset` (false → nothing to generate; caller warns). */
  hasPreset: boolean;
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
  const { base, entryFile, readSources, contents } = options;
  const resolved = await resolveEntryConfig(entryCss, base, entryFile);
  const generator = await createGenerator(resolved.config);

  const includes: string[] = [];
  const excludes: string[] = [];
  for (const glob of resolved.config.content?.filesystem ?? []) {
    if (glob.startsWith("!")) excludes.push(glob.slice(1));
    else includes.push(glob);
  }
  const { files, sources } = contents ? { files: [], sources: contents } : readSources ? await readSources(includes, excludes) : { files: [], sources: [] };

  const result = await generateSources(generator, files, sources);
  return {
    layers: result.getLayers() || "",
    files,
    unknown: resolved.unknown,
    undeclared: resolved.undeclared,
    matched: result.matched.size,
    hasTeacss: resolved.hasTeacss,
    hasPreset: Boolean(resolved.config.presets?.length),
  };
}
