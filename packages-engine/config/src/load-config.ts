import fs from "node:fs";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import type { UserConfig, UserConfigDefaults } from "@teacss/core";
import { mergeContentOptions } from "@teacss/core";
import { consola } from "consola";
import { resolveEntryWithEvidence } from "./entry-operation";
import { addPresetSourcesToError } from "./resolvePresets";
import { cssDialectOf, scanTopLevelAtRules } from "./scanCustom";
import type { SourceDeclarationAttempt } from "./source-scan";
import { copySourceDeclarations } from "./source-scan";

const ENTRY_PROVENANCE = Symbol.for("@teacss/config/entry-provenance");
/** Same shape as copySourceDeclarations: carry the entry identity onto the merged config. */
function copyEntryProvenance<T extends object>(target: T, source: object): T {
  const descriptor = Object.getOwnPropertyDescriptor(source, ENTRY_PROVENANCE);
  if (descriptor) Object.defineProperty(target, ENTRY_PROVENANCE, { value: descriptor.value, configurable: true });
  return target;
}

export interface LoadConfigResult<U> {
  config: U;
  /** CSS entry graph, package preset entries, and bounded local preset graphs. */
  sources: string[];
}

/** Relative files that can change CSS-entry discovery, in resolution order. */
export const entryDiscoveryFiles = Object.freeze(["package.json", "index.css", "src/index.css"] as const);
const [PACKAGE_MANIFEST, ...ENTRY_CANDIDATES] = entryDiscoveryFiles;

function mergeDefinedConfig<U extends UserConfig>(defaults: UserConfigDefaults, config: U): U {
  const merged = { ...defaults } as U;
  for (const key of Reflect.ownKeys(config)) {
    const descriptor = Object.getOwnPropertyDescriptor(config, key);
    if (!descriptor?.enumerable) continue;
    let value: unknown = Reflect.get(config, key);
    if (value === undefined) continue;
    // A CSS entry's @source content must not replace a host's content defaults, such as a pipeline.
    if (key === "content" && defaults.content) value = mergeContentOptions([defaults.content, value as NonNullable<UserConfig["content"]>]);
    Object.defineProperty(merged, key, { value, configurable: true, enumerable: true, writable: true });
  }
  return merged;
}

function hasTeacssDirective(file: string): boolean {
  try {
    const css = fs.readFileSync(file, "utf8");
    if (!css.includes("@teacss")) return false;
    return scanTopLevelAtRules(css, false, cssDialectOf(file)).some((rule) => rule.name === "teacss" && rule.prelude === "" && rule.terminator !== "block");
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
async function resolveLoadConfig<U extends UserConfig>(cwd: string, configOrPath: string | U, defaults: UserConfigDefaults, evidence: { attempt?: SourceDeclarationAttempt }): Promise<LoadConfigResult<U>> {
  if (typeof configOrPath !== "string") {
    return { config: mergeDefinedConfig(defaults, configOrPath), sources: [] };
  }

  const target = resolve(cwd, configOrPath);
  const entry = fs.existsSync(target) && fs.statSync(target).isFile() ? target : findEntry(target);

  if (!entry) return { config: { ...defaults } as U, sources: [] };

  let entryCss: string;
  try {
    entryCss = fs.readFileSync(entry, "utf8");
  } catch (cause) {
    addPresetSourcesToError(cause, [entry]);
    throw cause;
  }
  const outcome = await resolveEntryWithEvidence(entryCss, dirname(entry), entry);
  if (outcome.status === "failed") {
    evidence.attempt = outcome.attempt;
    addPresetSourcesToError(outcome.cause, [entry]);
    throw outcome.cause;
  }
  const resolvedEntry = outcome.result;
  const { config } = resolvedEntry;
  const merged = mergeDefinedConfig(defaults, config as U);
  copySourceDeclarations(merged, config);
  copyEntryProvenance(merged, config);

  // No implicit default preset: an entry that declares no `@presets` produces no
  // utilities. Honor a caller-supplied default (e.g. the editor's), else prompt
  // the user to declare one — config never reaches for a specific preset itself.
  if (!config.presets?.length) {
    if (defaults.presets?.length) merged.presets = defaults.presets;
    else consola.warn(`[@teacss/config] ${entry}: the entry selects no preset, so no class matches; add @presets "standard"; (built-in presets: standard, icons, official)`);
  }

  return copySourceDeclarations({ config: merged, sources: Array.from(new Set([entry, ...resolvedEntry.sources])) }, resolvedEntry);
}

type AcceptedLoadOutcome<U> = { status: "resolved"; result: LoadConfigResult<U> } | { status: "failed"; cause: unknown; attempt: SourceDeclarationAttempt | undefined };

export async function loadWithDeclarationEvidence<U extends UserConfig>(cwd: string, configOrPath: string | U, defaults: UserConfigDefaults): Promise<AcceptedLoadOutcome<U>> {
  const evidence: { attempt?: SourceDeclarationAttempt } = {};
  try {
    return { status: "resolved", result: await resolveLoadConfig(cwd, configOrPath, defaults, evidence) };
  } catch (cause) {
    return { status: "failed", cause, attempt: evidence.attempt };
  }
}

export async function loadConfig<U extends UserConfig>(cwd = process.cwd(), configOrPath: string | U = cwd, defaults: UserConfigDefaults = {}): Promise<LoadConfigResult<U>> {
  const outcome = await loadWithDeclarationEvidence(cwd, configOrPath, defaults);
  if (outcome.status === "failed") throw outcome.cause;
  return outcome.result;
}
