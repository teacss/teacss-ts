export type { EntryColorAlias, EntrySourceRange } from "./customAlias";
// Entry-config resolution primitives (css-tree-free) — config owns these so every
// consumer (rsbuild, runtime→LSP/cli/postcss) resolves config from the CSS entry.
export * from "./customToTheme";
export * from "./diagnoseCustom";
export * from "./entry-lists";
export { entryDiscoveryFiles, findEntry, type LoadConfigResult, loadConfig } from "./load-config";
export * from "./parseEntry";
export * from "./resolveCustomTheme";
export * from "./resolveEntryConfig";
export { getPresetSourcesFromError as getConfigSourcesFromError, resolvePresets } from "./resolvePresets";
export * from "./scanCustom";

import process from "node:process";
import type { UserConfig, UserConfigDefaults } from "@teacss/core";
import { createAcceptedConfigLoader } from "./recovery";

/** Recover from errors with the last successfully resolved configuration. */
export function createRecoveryConfigLoader<U extends UserConfig>() {
  const load = createAcceptedConfigLoader<U>(true);
  return (cwd = process.cwd(), configOrPath: string | U = cwd, defaults: UserConfigDefaults = {}) => load(cwd, configOrPath, defaults);
}
