import { resolve } from "node:path";
import { expandClassGroups, mergeDeep, type Preset, resolveConfig, splitClassTokens, type UserConfig } from "@teacss/core";
import { EntryConfigError, type EntryDiagnostic } from "./entry-lists";
import { expandEntryImports } from "./expandEntryImports";
import { type EntryShortcut, type EntrySource, parseEntry } from "./parseEntry";
import { resolveCustomTheme } from "./resolveCustomTheme";
import { addPresetSourcesToError, resolvePresetGraph } from "./resolvePresets";
import { cssDialectOf } from "./scanCustom";
import { attachSourceDeclarations, observeSourceDeclarations, type SourceDeclarationAttempt, type SourceDeclarationSnapshot, sourceDeclarationIntent } from "./source-scan";

export interface ResolveEntryResult {
  /** UserConfig assembled from the entry — feed straight to `createGenerator`. */
  config: UserConfig;
  /** `@custom` var names that didn't register (decision 11 — for diagnostics/warnings). */
  unknown: string[];
  /** Whether the entry has a `@teacss;` placeholder. */
  hasTeacss: boolean;
  /** Absolute config dependencies: followed and missing imports, sourced CSS, package preset entries, and local preset modules. */
  sources: string[];
}

interface SourceDirectiveScan {
  /** `@shortcut` declarations from matched `.css` files, in visit order. */
  shortcuts: EntryShortcut[];
  /** `@safelist` quoted token lists from matched `.css` files, in visit order. */
  safelist: string[];
  /** Absolute paths of every matched `.css` file (for watch invalidation). */
  files: string[];
  snapshot: SourceDeclarationSnapshot;
}

/**
 * Scan `.css` files matched by the entry's `@source` globs for `@shortcut`
 * and `@safelist` declarations. Explicit `@source` globs are authoritative
 * (no implicit ignores, like the integrations' content scan); `!`-excluded
 * globs apply, and non-`.css` matches and files already inlined by `@import`
 * are skipped. Files are visited in sorted path order, so within the scan a
 * later path wins a shortcut name conflict. Every matched `.css` file is
 * reported — one with no registering directive today can gain one later, so
 * watchers must cover them all.
 */
function scanSourceDirectives(snapshot: SourceDeclarationSnapshot): SourceDirectiveScan {
  const files = snapshot.members.map((member) => member.path);
  const shortcuts: EntryShortcut[] = [];
  const safelist: string[] = [];
  for (const { contents: css } of snapshot.members) {
    if (!css.includes("@shortcut") && !css.includes("@safelist")) continue;
    const parsed = parseEntry(css);
    shortcuts.push(...parsed.shortcuts);
    safelist.push(...parsed.safelist);
  }
  return { shortcuts, safelist, files, snapshot };
}

/**
 * Why globset, the matcher teacss-rs reads `@source` with, would refuse `glob`. Parentheses and a `]`
 * outside a class are literal characters there.
 */
function sourceGlobError(glob: string): string | undefined {
  let groups = 0;
  for (let index = 0; index < glob.length; index++) {
    const char = glob[index];
    if (char === "\\") {
      if (++index >= glob.length) return "dangling '\\'";
    } else if (char === "{") {
      groups++;
    } else if (char === "}") {
      if (groups-- === 0) return "unopened alternate group; missing '{' (maybe escape '}' with '[}]'?)";
    } else if (char === "[") {
      // A class runs to the first `]` after its first member; a `-` between two members is a range.
      let cursor = index + 1;
      if (glob[cursor] === "!" || glob[cursor] === "^") cursor++;
      let first = true;
      let rangeStart: string | undefined;
      let previous: string | undefined;
      for (; ; cursor++) {
        const member = glob[cursor];
        if (member === undefined) return "unclosed character class; missing ']'";
        if (member === "]" && !first) break;
        if (member === "-" && !first && rangeStart === undefined) rangeStart = previous;
        else {
          if (rangeStart !== undefined && member < rangeStart) return "invalid character range";
          rangeStart = undefined;
          previous = member;
        }
        first = false;
      }
      index = cursor;
    }
  }
  if (groups > 0) return "unclosed alternate group; missing '}' (maybe escape '{' with '[{]'?)";
}

const STANDARD_PRESET = "@teacss/preset-standard";

/**
 * Standard's theme holds the medium scale. Another step's scale goes in a theme-only preset right
 * after Standard, so later presets and `@custom` still override it; with Standard nested in another
 * preset, it goes after every preset.
 */
function withRadiusStep(presets: Preset[], radius: Readonly<Record<string, string>> | undefined): Preset[] {
  if (!radius) return presets;
  const at = presets.findIndex((preset) => preset.name === STANDARD_PRESET) + 1 || presets.length;
  return [...presets.slice(0, at), { name: "@teacss/config/radius", theme: { radius } }, ...presets.slice(at)];
}

/** The first `@source` that is not a glob, which would otherwise match nothing unnoticed. */
function diagnoseSourceGlobs(sources: readonly EntrySource[], file: string | undefined): EntryDiagnostic[] {
  for (const { glob, exclude } of sources) {
    const reason = sourceGlobError(glob);
    if (reason) return [{ file, start: 0, end: 0, message: `@source "${exclude ? "!" : ""}${glob}" is not a glob: ${reason}` }];
  }
  return [];
}

/**
 * Resolve a CSS entry into a `UserConfig` — the single source every integration
 * uses. `@presets` → presets (no implicit default — an entry with no `@presets`
 * gets no presets, and the caller warns); `@source` → `content.filesystem`
 * (`!`-prefixed = exclude); `@custom` → a theme patch; `@shortcut` → custom
 * shortcuts (later declarations of the same name win); `@safelist` → safelist
 * tokens (group syntax expands, duplicates collapse).
 * Unconditional local `@import` statements are followed first, so entry
 * directives in imported CSS files take effect at the import's position and
 * the imported files join `sources` for watch invalidation.
 * `.css` files matched by `@source` also register their `@shortcut` and
 * `@safelist` declarations (only those two — other entry directives stay
 * entry/import scoped): they resolve before the entry's own text, so the
 * entry and its `@import`s win shortcut name conflicts while safelist
 * tokens accumulate, and the matched files join `sources`.
 * `base` is the entry file's directory (for `@presets` relative specifiers and
 * `@import` resolution). Pass `entryFile` when the CSS has a filesystem identity
 * so an imported file that points back to the root entry closes the cycle.
 */
async function resolveEntry(entryCss: string, base: string, entryFile: string | undefined, /** @internal Unsaved CSS text keyed by absolute filename; never committed or written. */ sourceOverrides: ReadonlyMap<string, string> | undefined, evidence: { attempt?: SourceDeclarationAttempt }): Promise<ResolveEntryResult> {
  const imports = expandEntryImports(entryCss, base, entryFile, sourceOverrides);
  const importSources = [...imports.files, ...imports.missing];
  const dialect = cssDialectOf(entryFile);
  const entry = parseEntry(imports.css, undefined, dialect);
  let aliasIndex = 0;
  for (const block of entry.custom) if (block.alias) block.alias = imports.aliases[aliasIndex++];

  const notGlobs = diagnoseSourceGlobs(entry.sources, entryFile);
  if (notGlobs.length) {
    const error = new EntryConfigError(notGlobs);
    addPresetSourcesToError(error, importSources);
    throw error;
  }

  const intent = sourceDeclarationIntent(
    base,
    entry.sources.filter((source) => !source.exclude).map((source) => source.glob),
    // The entry and its imports are read as the entry; a `@source` that matches them does not make them declaration files too.
    entryFile === undefined ? imports.files : [...imports.files, resolve(base, entryFile)],
    entry.sources.filter((source) => source.exclude).map((source) => source.glob),
  );
  const sourceScanTask = observeSourceDeclarations(intent, sourceOverrides).then((attempt) => {
    evidence.attempt = attempt;
    if (attempt.status === "failed") throw attempt.cause;
    return scanSourceDirectives(attempt);
  });
  const [resolvedPresets, sourceScan] = await Promise.all([entry.presets.length ? resolvePresetGraph(entry.presets, base) : { presets: [], sources: [] }, sourceScanTask]).catch(async (error) => {
    await sourceScanTask.catch(() => undefined);
    addPresetSourcesToError(error, importSources);
    throw error;
  });
  const presets = resolvedPresets.presets;

  // Discover namespaces after preset hooks, then validate the completed entry.
  let theme: Record<string, unknown> = {};
  let unknown: string[] = [];
  let aliases: readonly string[] = [];
  let radius: Readonly<Record<string, string>> | undefined;
  const candidates = Object.freeze(Object.fromEntries(Object.entries(entry.rolePalettes ?? {}).map(([role, names]) => [role, Object.freeze([...names])])));
  // A preset hook survives generic config merges and clones; a top-level symbol
  // would be dropped by mergeConfigs. This is internal parser data, not theme.
  const candidatePreset: Preset = {
    name: "@teacss/config/role-palettes",
    configResolved(config) {
      Object.defineProperty(config, Symbol.for("@teacss/config/role-palettes"), { value: candidates, configurable: true });
      Object.defineProperty(config, Symbol.for("@teacss/config/color-aliases"), { value: aliases, configurable: true });
    },
  };
  await resolveConfig({
    presets,
    configResolved(config) {
      const metadata = config as unknown as Record<symbol, readonly string[]>;
      ({ theme, unknown, aliases } = resolveCustomTheme(entry.custom, { theme: config.theme as Record<string, unknown>, physicalPalettes: metadata[Symbol.for("@teacss/preset-standard/physical-palettes")], aliases: metadata[Symbol.for("@teacss/config/color-aliases")] }));
      const hasStandard = config.presets.some((preset) => preset.name === STANDARD_PRESET);
      if (entry.rolePalettes && !hasStandard) throw new TypeError("Role palette directives require an explicitly enabled Standard preset");
      if (imports.hasRadius && !hasStandard) throw new TypeError("The @radius directive requires an explicitly enabled Standard preset");
      if (entry.radius !== "medium") radius = (metadata[Symbol.for("@teacss/preset-standard/radius-scales")] as unknown as Record<string, Readonly<Record<string, string>>> | undefined)?.[entry.radius];
      config.theme = mergeDeep(config.theme, theme);
      if (entry.rolePalettes || aliases.length) candidatePreset.configResolved?.(config);
    },
  }).catch((error) => {
    addPresetSourcesToError(error, [...importSources, ...sourceScan.files, ...resolvedPresets.sources]);
    throw error;
  });

  const filesystem = [...entry.sources.filter((s) => !s.exclude).map((s) => s.glob), ...entry.sources.filter((s) => s.exclude).map((s) => `!${s.glob}`)];

  // Source-scanned declarations resolve first: the entry (and its @imports)
  // win shortcut name conflicts, while safelist tokens just accumulate.
  const shortcutDecls = [...sourceScan.shortcuts, ...entry.shortcuts];
  const shortcuts = Object.fromEntries(shortcutDecls.map(({ name, expansion }) => [name, expansion]));

  const safelist = [...new Set([...sourceScan.safelist, ...entry.safelist].flatMap((tokens) => splitClassTokens(expandClassGroups(tokens))))];

  // No `@source` leaves `content` undeclared so integrations keep their
  // default-glob implicit source discovery — an empty `filesystem` array
  // would silently scan nothing.
  const stepPresets = withRadiusStep(presets, radius);
  const config = { presets: entry.rolePalettes || aliases.length ? [...stepPresets, candidatePreset] : stepPresets, theme, ...(entry.sources.length ? { content: { filesystem } } : {}), ...(shortcutDecls.length ? { shortcuts } : {}), ...(safelist.length ? { safelist } : {}) } as UserConfig;
  // Engine facades (v02.9 §4.4) read the entry identity and the declaration
  // snapshot off the config object itself; both stay non-enumerable so
  // mergeDefinedConfig/mergeConfigs never copy them into clones.
  // The entry text this resolution used, so an engine facade reads the same source instead of a
  // possibly stale file on disk.
  const entryProvenance = Object.freeze({ base, entryFile, entryCss: entryFile === undefined ? undefined : entryCss, derivedKeys: Object.keys(config) });
  Object.defineProperty(config, Symbol.for("@teacss/config/entry-provenance"), { value: entryProvenance, configurable: true });
  attachSourceDeclarations(config, sourceScan.snapshot);
  return attachSourceDeclarations(
    {
      config,
      unknown,
      // The insertion point belongs to the entry file itself — a stray bare
      // `@teacss` inside an imported file must not flip it.
      hasTeacss: imports.files.length === 0 ? entry.hasTeacss : parseEntry(entryCss, undefined, dialect).hasTeacss,
      sources: [...importSources, ...sourceScan.files, ...resolvedPresets.sources],
    },
    sourceScan.snapshot,
  );
}

export type EntryConfigOutcome = { readonly status: "resolved"; readonly result: ResolveEntryResult } | { readonly status: "failed"; readonly cause: unknown; readonly attempt: SourceDeclarationAttempt | undefined };

export async function resolveEntryWithEvidence(entryCss: string, base: string, entryFile?: string, sourceOverrides?: ReadonlyMap<string, string>): Promise<EntryConfigOutcome> {
  const evidence: { attempt?: SourceDeclarationAttempt } = {};
  try {
    return { status: "resolved", result: await resolveEntry(entryCss, base, entryFile, sourceOverrides, evidence) };
  } catch (cause) {
    return { status: "failed", cause, attempt: evidence.attempt };
  }
}
