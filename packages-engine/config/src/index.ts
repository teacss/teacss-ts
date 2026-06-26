import fs from "node:fs";
import { dirname, resolve } from "node:path";
import process from "node:process";
import type { UserConfig, UserConfigDefaults } from "@teacss/core";
import { cyan } from "colorette";
import { consola } from "consola";
import type { LoadConfigResult, LoadConfigSource } from "unconfig";
import { createConfigLoader as createLoader } from "unconfig";

// Entry-config resolution primitives (css-tree-free) — config owns these so every
// consumer (rsbuild, runtime→LSP/cli/postcss) resolves config from the CSS entry.
export * from "./customToTheme";
export * from "./diagnoseCustom";
export * from "./parseEntry";
export * from "./resolveEntryConfig";
export * from "./resolvePresets";
export type { LoadConfigResult, LoadConfigSource };

export async function loadConfig<U extends UserConfig>(cwd = process.cwd(), configOrPath: string | U = cwd, extraConfigSources: LoadConfigSource[] = [], defaults: UserConfigDefaults = {}): Promise<LoadConfigResult<U>> {
  let inlineConfig = {} as U;
  let hasUserCustomConfig = false;

  if (typeof configOrPath !== "string") {
    hasUserCustomConfig = true;
    inlineConfig = configOrPath;
    if (inlineConfig.configFile === false) {
      return {
        config: inlineConfig as U,
        sources: [],
      };
    } else {
      configOrPath = inlineConfig.configFile || process.cwd();
    }
  }

  const resolved = resolve(configOrPath);

  let isFile = false;
  if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    isFile = true;
    cwd = dirname(resolved);
  } else {
    if (/\.(?:ts|js|mjs|cjs|mts)$/.test(configOrPath) && resolve(configOrPath) !== resolve(cwd)) {
      throw new Error(`[@teacss/config] Custom config file not found: ${cyan(configOrPath)}. Please check the path and try again.`);
    }
  }

  const loader = createLoader<U>({
    sources: isFile
      ? [
          {
            files: resolved,
            extensions: [],
          },
        ]
      : [{ files: ["teacss.config"] }, ...extraConfigSources],
    cwd,
  });

  const result = await loader.load();

  if (!hasUserCustomConfig && !isFile && !result.config) {
    consola.error(`[@teacss/config] Config file not found in ${cyan(configOrPath)} - loading default config.`);
  }

  result.config = Object.assign(defaults, inlineConfig, result.config ?? {});

  if (result.config.configDeps) {
    result.sources = [...result.sources, ...result.config.configDeps.map((configDep: string) => resolve(cwd, configDep))];
  }

  return result;
}

/**
 * Create a factory function that returns a config loader that recovers from errors.
 *
 * When it fails to load the config, it will return the last successfully loaded config.
 *
 * Mainly used for dev-time where users might have a broken config in between changes.
 */
export function createRecoveryConfigLoader<U extends UserConfig>() {
  let lastResolved: LoadConfigResult<U> | undefined;
  return async (cwd = process.cwd(), configOrPath: string | U = cwd, extraConfigSources: LoadConfigSource[] = [], defaults: UserConfigDefaults = {}) => {
    try {
      const config = await loadConfig(cwd, configOrPath, extraConfigSources, defaults);
      lastResolved = config;
      return config;
    } catch (e) {
      if (lastResolved) {
        consola.error(`[@teacss/config] Error loading config:`, e);
        return lastResolved;
      }
      throw e;
    }
  };
}
