import { defaultSettings, type ServerSettings } from "@teacss/language-service";

export const MAX_AUTOCOMPLETE_ITEMS = 10_000;

export interface WorkspaceInitializationOptions {
  root?: unknown;
  semanticTokens?: "native" | "overlay";
  workspaceFileDir?: string;
  workspaceFolderPaths?: string[];
}

type SettingsRecord = Record<string, unknown>;

function asRecord(value: unknown): SettingsRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? (value as SettingsRecord) : {};
}

function booleanSetting(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function rootSetting(value: unknown, fallback: ServerSettings["root"]): ServerSettings["root"] {
  if (value === null) return undefined;
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.filter((root): root is string => typeof root === "string");
  return fallback;
}

function remRatioSetting(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : fallback;
}

function maxItemsSetting(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(MAX_AUTOCOMPLETE_ITEMS, Math.max(0, Math.floor(value)));
}

export function normalizeInitializationOptions(input: unknown): WorkspaceInitializationOptions {
  const options = asRecord(input);
  const normalized: WorkspaceInitializationOptions = {};
  if (Object.hasOwn(options, "root")) normalized.root = options.root;
  if (options.semanticTokens === "native" || options.semanticTokens === "overlay") normalized.semanticTokens = options.semanticTokens;
  if (typeof options.workspaceFileDir === "string") normalized.workspaceFileDir = options.workspaceFileDir;
  if (Array.isArray(options.workspaceFolderPaths)) normalized.workspaceFolderPaths = options.workspaceFolderPaths.filter((path): path is string => typeof path === "string");
  return normalized;
}

export function normalizeSettings(previous: ServerSettings, input: unknown): ServerSettings {
  const settings = asRecord(input);
  const autocomplete = asRecord(settings.autocomplete);
  const matchType = autocomplete.matchType;

  return {
    root: rootSetting(settings.root, previous.root),
    colorPreview: booleanSetting(settings.colorPreview, previous.colorPreview),
    remToPxPreview: booleanSetting(settings.remToPxPreview, previous.remToPxPreview),
    remToPxRatio: remRatioSetting(settings.remToPxRatio, previous.remToPxRatio),
    syntaxHighlight: booleanSetting(settings.syntaxHighlight, previous.syntaxHighlight),
    strictAnnotationMatch: booleanSetting(settings.strictAnnotationMatch, previous.strictAnnotationMatch),
    unmatchedDiagnostics: booleanSetting(settings.unmatchedDiagnostics, previous.unmatchedDiagnostics),
    autocompleteMatchType: matchType === "prefix" || matchType === "fuzzy" ? matchType : previous.autocompleteMatchType,
    autocompleteStrict: booleanSetting(autocomplete.strict, previous.autocompleteStrict),
    autocompleteMaxItems: maxItemsSetting(autocomplete.maxItems, previous.autocompleteMaxItems),
  };
}

export function initializeSettings(input?: unknown): ServerSettings {
  return normalizeSettings(defaultSettings, input);
}
