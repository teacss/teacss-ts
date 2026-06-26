// Rsbuild integration for TeaCSS — the PostCSS-free build path: scan content,
// generate utilities through @teacss/core, optimize with lightningcss (minify +
// vendor prefixing). The core engine has no PostCSS dependency, so nothing here
// touches PostCSS.
//
// Engine / lightningcss / tinyglobby are imported *dynamically* inside the async
// functions: rsbuild loads its config via jiti (CJS), which can't resolve these
// workspace ESM packages at config-load — but the functions run under the real
// runtime, where they resolve. Type-only imports below are erased, so they never
// hit jiti.
import { readFile } from "node:fs/promises";
import process from "node:process";
import type { Minify, RsbuildPlugin } from "@rsbuild/core";
import type { UserConfig } from "@teacss/core";
import type { Targets } from "lightningcss";

// lightningcss encodes a browser version as major<<16 | minor<<8. Fallback when
// the environment has no browserslist.
const v = (maj: number, min = 0): number => (maj << 16) | (min << 8);
export const DEFAULT_TARGETS: Targets = { safari: v(14), chrome: v(90), firefox: v(88), edge: v(90) };

const DEFAULT_IGNORE = ["**/node_modules/**", "**/dist/**", "**/build/**", "**/storybook-static/**"];

export interface TeacssGenerateOptions {
  /** Project root to scan + resolve config from. @default process.cwd() */
  cwd?: string;
  /** Path to a teacss config file. Ignored when `config` is given. */
  configPath?: string;
  /** Inline config — skips file loading (useful for tests / programmatic use). */
  config?: UserConfig;
  /** Inline source contents to extract utilities from — skips the filesystem scan. */
  contents?: string[];
  /** Globs ignored during the filesystem scan. */
  ignore?: string[];
}

export interface TeacssPluginOptions extends TeacssGenerateOptions {
  /**
   * Optimize the output with lightningcss (minify + vendor prefixing).
   * `true`/`false` toggles it; `{ minify }` overrides just minification.
   * @default optimize in production, skip in development.
   */
  optimize?: boolean | { minify?: boolean };
  /** lightningcss targets override. @default derived from the environment's browserslist. */
  targets?: Targets;
  /** Which CSS entry carries the `@teacss` directive. @default /index\.css$/ */
  test?: RegExp;
}

/** Read the text of every file matched by `globs` (missing/unreadable → ""). */
async function readContent(cwd: string, globs: string[], ignore: string[]): Promise<{ files: string[]; sources: string[] }> {
  const { glob } = await import("tinyglobby");
  const files = await glob(globs, { cwd, absolute: true, ignore });
  const sources = await Promise.all(files.map((file) => readFile(file, "utf8").catch(() => "")));
  return { files, sources };
}

/**
 * Scan content (or use inline `contents`) and generate the utilities used.
 * Returns the raw layered CSS (preflight vars + utilities, no optimization),
 * the match count, and the absolute paths scanned (for watch registration).
 */
export async function generate(options: TeacssGenerateOptions = {}): Promise<{ css: string; utilities: number; files: string[] }> {
  const { cwd = process.cwd(), configPath, config, contents, ignore = DEFAULT_IGNORE } = options;
  const [{ createRecoveryConfigLoader }, { createGenerator }, { defaultFilesystemGlobs }] = await Promise.all([import("@teacss/config"), import("@teacss/core"), import("@teacss/runtime")]);

  const resolved = config ?? (await createRecoveryConfigLoader()(cwd, configPath)).config;
  const generator = await createGenerator(resolved);

  const globs = generator.config.content?.filesystem ?? defaultFilesystemGlobs;
  const { files, sources } = contents ? { files: [], sources: contents } : await readContent(cwd, globs, ignore);

  // One generation pass over all content. The generator extracts + dedupes
  // candidates internally, so a single pass over the joined sources matches the
  // exact same utility set as scanning file-by-file in one shot.
  const result = await generator.generate(sources.join("\n"));
  return { css: result.getLayers() || "", utilities: result.matched.size, files };
}

/**
 * Optimize CSS with lightningcss: minify + vendor prefixing. Targets come from
 * `targets`, else the given `browserslist`, else a sensible default. `errorRecovery`
 * skips any single malformed rule instead of failing the build.
 */
export async function optimize(css: string, { minify = true, targets, browserslist }: { minify?: boolean; targets?: Targets; browserslist?: string[] } = {}): Promise<{ css: string; skipped: number }> {
  const { transform, browserslistToTargets } = await import("lightningcss");
  const resolvedTargets = targets ?? (browserslist?.length ? browserslistToTargets(browserslist) : DEFAULT_TARGETS);
  const out = transform({ filename: "teacss.css", code: Buffer.from(css), minify, errorRecovery: true, targets: resolvedTargets });
  return { css: out.code.toString(), skipped: out.warnings?.length ?? 0 };
}

/** Whether to minify, from Rsbuild's `output.minify` config + build mode. */
export function resolveMinify(minify: Minify | undefined, isProd: boolean): boolean {
  if (typeof minify === "boolean" || minify == null) return (minify ?? true) && isProd;
  return minify.css !== false && (minify.css === "always" || isProd);
}

/**
 * Rsbuild plugin: replace the `@teacss` directive in a CSS entry with generated
 * utilities, optimized with lightningcss. PostCSS-free.
 *
 * - Optimizes (minify + prefix) in production, skips it in development for fast
 *   rebuilds — overridable via `optimize`.
 * - Registers scanned files as build dependencies, so editing content re-runs
 *   generation in watch/dev mode.
 */
export function pluginTeacss(options: TeacssPluginOptions = {}): RsbuildPlugin {
  const { optimize: optimizeOption, targets: targetsOption, test = /index\.css$/, ...generateOptions } = options;
  return {
    name: "teacss",
    setup(api) {
      api.transform({ test }, async ({ code, environment, addDependency }) => {
        if (!code.includes("@teacss")) return code;

        const { css: layers, utilities, files } = await generate(generateOptions);
        // Watch the scanned content — editing any of it re-runs this transform.
        for (const file of files) addDependency(file);

        const replaced = code.replace(/@teacss;?/g, layers);
        const isProd = (environment.config.mode ?? process.env.NODE_ENV) === "production";

        // Default: optimize in prod, skip in dev. Skipping emits the raw layers (fast,
        // and tolerant of demo CSS lightningcss would reject — the browser ignores it).
        if (!(optimizeOption ?? isProd)) {
          api.logger.info(`@teacss/rsbuild: ${utilities} utilities (dev, unoptimized) → ${(replaced.length / 1024).toFixed(1)}KB`);
          return { code: replaced };
        }

        const minify = typeof optimizeOption === "object" && optimizeOption.minify !== undefined ? optimizeOption.minify : resolveMinify(environment.config.output.minify, isProd);
        const { css, skipped } = await optimize(replaced, { minify, targets: targetsOption, browserslist: environment.browserslist });
        api.logger.info(`@teacss/rsbuild: ${utilities} utilities${skipped ? `, ${skipped} skipped` : ""} → ${(css.length / 1024).toFixed(1)}KB`);
        return { code: css };
      });
    },
  };
}
