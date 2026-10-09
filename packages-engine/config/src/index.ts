import fs from "node:fs";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import type { UserConfig, UserConfigDefaults } from "@teacss/core";
import { consola } from "consola";
import { resolveEntryConfig } from "./resolveEntryConfig";
import { addPresetSourcesToError, getPresetSourcesFromError } from "./resolvePresets";
import { scanTopLevelAtRules } from "./scanCustom";

export type { EntryColorAlias, EntrySourceRange } from "./customAlias";
// Entry-config resolution primitives (css-tree-free) — config owns these so every
// consumer (rsbuild, runtime→LSP/cli/postcss) resolves config from the CSS entry.
export * from "./customToTheme";
export * from "./diagnoseCustom";
export * from "./entry-lists";
export * from "./parseEntry";
export * from "./resolveCustomTheme";
export * from "./resolveEntryConfig";
export { getPresetSourcesFromError as getConfigSourcesFromError, resolvePresets } from "./resolvePresets";
export * from "./scanCustom";

export interface LoadConfigResult<U> {
  config: U;
  /** CSS entry graph, package preset entries, and bounded local preset graphs. */
  sources: string[];
}

/** Relative files that can change CSS-entry discovery, in resolution order. */
export const entryDiscoveryFiles = Object.freeze(["package.json", "index.css", "src/index.css"] as const);
const [PACKAGE_MANIFEST, ...ENTRY_CANDIDATES] = entryDiscoveryFiles;

function configFailureFingerprint(error: unknown): string {
  const errorText = error instanceof Error ? `${error.name}:${error.message}` : `${typeof error}:${String(error)}`;
  const sourceSignatures = Array.from(new Set(getPresetSourcesFromError(error)))
    .sort()
    .map((source) => {
      try {
        const stats = fs.statSync(source);
        return `${source}:${stats.mtimeMs}:${stats.ctimeMs}:${stats.size}:${stats.ino}`;
      } catch (sourceError) {
        const code = (sourceError as NodeJS.ErrnoException).code;
        return `${source}:${code === "ENOENT" ? "missing" : `unreadable:${code ?? String(sourceError)}`}`;
      }
    });
  return JSON.stringify([errorText, sourceSignatures]);
}

function mergeDefinedConfig<U extends UserConfig>(defaults: UserConfigDefaults, config: U): U {
  const merged = { ...defaults } as U;
  for (const key of Reflect.ownKeys(config)) {
    const descriptor = Object.getOwnPropertyDescriptor(config, key);
    if (!descriptor?.enumerable) continue;
    const value = Reflect.get(config, key);
    if (value === undefined) continue;
    Object.defineProperty(merged, key, { value, configurable: true, enumerable: true, writable: true });
  }
  return merged;
}

function hasTeacssDirective(file: string): boolean {
  try {
    const css = fs.readFileSync(file, "utf8");
    if (!css.includes("@teacss")) return false;
    return scanTopLevelAtRules(css).some((rule) => rule.name === "teacss" && rule.prelude === "" && rule.terminator !== "block");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}

/** A `package.json` `"teacss": { "entry": "…" }` override, if present. */
function entryOverride(root: string): string | undefined {
  try {
    const pkg = JSON.parse(fs.readFileSync(join(root, PACKAGE_MANIFEST), "utf8"));
    const entry = pkg?.teacss?.entry;
    return typeof entry === "string" ? entry : undefined;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

/** Find the CSS entry: package.json override → index.css → src/index.css. */
export function findEntry(root: string): string | undefined {
  const override = entryOverride(root);
  if (override) {
    const p = resolve(root, override);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }
  for (const rel of ENTRY_CANDIDATES) {
    const p = join(root, rel);
    if (fs.existsSync(p) && fs.statSync(p).isFile() && hasTeacssDirective(p)) return p;
  }
  return undefined;
}

/**
 * Resolve the TeaCSS config from the CSS entry. `configOrPath` is either an
 * inline `UserConfig` (used as-is — programmatic / preset authors) or a root
 * directory (or entry file) to discover the entry from. There is no
 * `teacss.config.ts` — the CSS entry is the only config source. No entry found →
 * empty config (just the caller's `defaults`). An entry that declares no
 * `@presets` warns: config never reaches for a specific preset itself.
 */
export async function loadConfig<U extends UserConfig>(cwd = process.cwd(), configOrPath: string | U = cwd, defaults: UserConfigDefaults = {}): Promise<LoadConfigResult<U>> {
  if (typeof configOrPath !== "string") {
    return { config: mergeDefinedConfig(defaults, configOrPath), sources: [] };
  }

  const target = resolve(cwd, configOrPath);
  const entry = fs.existsSync(target) && fs.statSync(target).isFile() ? target : findEntry(target);

  if (!entry) return { config: { ...defaults } as U, sources: [] };

  let resolvedEntry: Awaited<ReturnType<typeof resolveEntryConfig>>;
  try {
    resolvedEntry = await resolveEntryConfig(fs.readFileSync(entry, "utf8"), dirname(entry), entry);
  } catch (error) {
    addPresetSourcesToError(error, [entry]);
    throw error;
  }
  const { config } = resolvedEntry;
  const merged = mergeDefinedConfig(defaults, config as U);

  // No implicit default preset: an entry that declares no `@presets` produces no
  // utilities. Honor a caller-supplied default (e.g. the editor's), else prompt
  // the user to declare one — config never reaches for a specific preset itself.
  if (!config.presets?.length) {
    if (defaults.presets?.length) merged.presets = defaults.presets;
    else consola.warn(`[@teacss/config] "${entry}" declares no @presets — no utilities will be generated. Add one, e.g. \`@presets "standard";\``);
  }

  return { config: merged, sources: Array.from(new Set([entry, ...resolvedEntry.sources])) };
}

/**
 * A config loader that recovers from errors by returning the last good result —
 * useful in dev where the entry CSS may be momentarily broken between edits.
 */
export function createRecoveryConfigLoader<U extends UserConfig>() {
  const lastResolved = new Map<string, LoadConfigResult<U>>();
  const requestVersions = new Map<string, number>();
  const latestRequests = new Map<string, Promise<LoadConfigResult<U>>>();
  const lastReportedFailures = new Map<string, string>();
  const lastInlineResolved = new WeakMap<object, LoadConfigResult<U>>();
  const inlineRequestVersions = new WeakMap<object, number>();
  const latestInlineRequests = new WeakMap<object, Promise<LoadConfigResult<U>>>();
  const lastInlineReportedFailures = new WeakMap<object, string>();

  const getRequestVersion = (target: string | undefined, inlineConfig: object | undefined) => (target ? requestVersions.get(target) : inlineConfig ? inlineRequestVersions.get(inlineConfig) : undefined);
  const getLatestRequest = (target: string | undefined, inlineConfig: object | undefined) => (target ? latestRequests.get(target) : inlineConfig ? latestInlineRequests.get(inlineConfig) : undefined);
  const followLatestRequest = async (target: string | undefined, inlineConfig: object | undefined) => {
    while (true) {
      const version = getRequestVersion(target, inlineConfig);
      const latest = getLatestRequest(target, inlineConfig);
      if (!latest) return;
      const result = await latest;
      if (getRequestVersion(target, inlineConfig) === version) return result;
    }
  };

  return (cwd = process.cwd(), configOrPath: string | U = cwd, defaults: UserConfigDefaults = {}) => {
    const target = typeof configOrPath === "string" ? resolve(cwd, configOrPath) : undefined;
    const inlineConfig = typeof configOrPath === "object" && configOrPath !== null ? configOrPath : undefined;
    const requestVersion = target ? (requestVersions.get(target) ?? 0) + 1 : inlineConfig ? (inlineRequestVersions.get(inlineConfig) ?? 0) + 1 : 0;
    if (target) requestVersions.set(target, requestVersion);
    else if (inlineConfig) inlineRequestVersions.set(inlineConfig, requestVersion);

    const request = loadConfig<U>(cwd, configOrPath, defaults).then(
      (result) => {
        if (target && requestVersions.get(target) === requestVersion) {
          lastResolved.set(target, result);
          lastReportedFailures.delete(target);
        } else if (inlineConfig && inlineRequestVersions.get(inlineConfig) === requestVersion) {
          lastInlineResolved.set(inlineConfig, result);
          lastInlineReportedFailures.delete(inlineConfig);
        }
        return result;
      },
      async (error) => {
        const isLatestRequest = target ? requestVersions.get(target) === requestVersion : inlineConfig ? inlineRequestVersions.get(inlineConfig) === requestVersion : true;
        if (!isLatestRequest) {
          const latest = await followLatestRequest(target, inlineConfig);
          if (latest) return latest;
        }

        const recovered = target ? lastResolved.get(target) : inlineConfig ? lastInlineResolved.get(inlineConfig) : undefined;
        if (!recovered) throw error;
        if (isLatestRequest) {
          const fingerprint = configFailureFingerprint(error);
          const previousFingerprint = target ? lastReportedFailures.get(target) : inlineConfig ? lastInlineReportedFailures.get(inlineConfig) : undefined;
          if (fingerprint !== previousFingerprint) {
            consola.error("[@teacss/config] Error resolving config from the CSS entry:", error);
            if (target) lastReportedFailures.set(target, fingerprint);
            else if (inlineConfig) lastInlineReportedFailures.set(inlineConfig, fingerprint);
          }
          const sources = Array.from(new Set([...recovered.sources, ...getPresetSourcesFromError(error)]));
          return sources.length === recovered.sources.length ? recovered : { ...recovered, sources };
        }
        return recovered;
      },
    );
    if (target) latestRequests.set(target, request);
    else if (inlineConfig) latestInlineRequests.set(inlineConfig, request);
    return request;
  };
}
