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
import type { RsbuildPlugin } from "@rsbuild/core";
import type { UserConfig } from "@teacss/core";
import type { Targets } from "lightningcss";

// lightningcss encodes a browser version as major<<16 | minor<<8. Older targets
// produce more vendor prefixing.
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
  /** lightningcss targets controlling vendor prefixing. @default DEFAULT_TARGETS */
  targets?: Targets;
  /** Minify the output. @default true */
  minify?: boolean;
  /** Which CSS entry carries the `@teacss` directive. @default /index\.css$/ */
  test?: RegExp;
}

/** Read the text of every file matched by `globs` (missing/unreadable → ""). */
async function readContent(cwd: string, globs: string[], ignore: string[]): Promise<string[]> {
  const { glob } = await import("tinyglobby");
  const files = await glob(globs, { cwd, absolute: true, ignore });
  return Promise.all(files.map((file) => readFile(file, "utf8").catch(() => "")));
}

/**
 * Scan content (or use inline `contents`) and generate the utilities used,
 * returning the raw layered CSS (preflight vars + utilities). No optimization.
 */
export async function generate(options: TeacssGenerateOptions = {}): Promise<{ css: string; utilities: number }> {
  const { cwd = process.cwd(), configPath, config, contents, ignore = DEFAULT_IGNORE } = options;
  const [{ createRecoveryConfigLoader }, { createGenerator }, { defaultFilesystemGlobs }] = await Promise.all([import("@teacss/config"), import("@teacss/core"), import("@teacss/runtime")]);

  const resolved = config ?? (await createRecoveryConfigLoader()(cwd, configPath)).config;
  const generator = await createGenerator(resolved);

  const sources = contents ?? (await readContent(cwd, generator.config.content?.filesystem ?? defaultFilesystemGlobs, ignore));

  // One generation pass over all content. The generator extracts + dedupes
  // candidates internally, so a single pass over the joined sources matches the
  // exact same utility set as scanning file-by-file — but avoids re-running
  // generation once per file plus a final union pass (byte-identical output, ~25% faster).
  const result = await generator.generate(sources.join("\n"));
  return { css: result.getLayers() || "", utilities: result.matched.size };
}

/**
 * Optimize CSS with lightningcss: minify + vendor prefixing per `targets`.
 * `errorRecovery` skips any single malformed rule instead of failing the build.
 */
export async function optimize(css: string, { minify = true, targets = DEFAULT_TARGETS }: { minify?: boolean; targets?: Targets } = {}): Promise<{ css: string; skipped: number }> {
  const { transform } = await import("lightningcss");
  const out = transform({ filename: "teacss.css", code: Buffer.from(css), minify, errorRecovery: true, targets });
  return { css: out.code.toString(), skipped: out.warnings?.length ?? 0 };
}

/**
 * Rsbuild plugin: replace the `@teacss` directive in a CSS entry with generated +
 * lightningcss-optimized utilities. PostCSS-free.
 *
 * Scope: generates once per CSS-entry transform — right for `build`. Live dev HMR
 * on newly-typed classes needs a content watcher (not yet implemented).
 */
export function pluginTeacss(options: TeacssPluginOptions = {}): RsbuildPlugin {
  const { targets, minify, test = /index\.css$/, ...generateOptions } = options;
  return {
    name: "teacss",
    setup(api) {
      api.transform({ test }, async ({ code }) => {
        if (!code.includes("@teacss")) return code;
        const { css: layers, utilities } = await generate(generateOptions);
        const { css, skipped } = await optimize(code.replace(/@teacss;?/g, layers), { minify, targets });
        api.logger.info(`@teacss/rsbuild: ${utilities} utilities${skipped ? `, ${skipped} skipped` : ""} → ${(css.length / 1024).toFixed(1)}KB`);
        return { code: css };
      });
    },
  };
}
