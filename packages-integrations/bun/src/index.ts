import { readFile } from "node:fs/promises";
import process from "node:process";
import type { UserConfig, UserConfigDefaults } from "@teacss/core";
import transformerDirectives from "@teacss/directives";
import { applyTransformerPipeline, createContext, defaultFilesystemGlobs } from "@teacss/runtime";
import type { BunPlugin } from "bun";
import { glob } from "tinyglobby";

/** Ids that resolve to the generated TeaCSS utility stylesheet. */
const ENTRY_RE = /^(?:virtual:)?teacss\.css$/;
const CSS_RE = /\.css$/;
const NAMESPACE = "teacss";
const DEFAULT_IGNORE = ["**/node_modules/**", "**/dist/**", "**/build/**", "**/storybook-static/**"];

async function readSourceFile(file: string): Promise<string> {
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return "";
    throw error;
  }
}

/**
 * Bun plugin for TeaCSS. Use it with `Bun.build` (or a `bunfig.toml` preload):
 *
 * ```ts
 * import { pluginTeacss } from "@teacss/bun";
 * await Bun.build({ entrypoints: ["./src/index.ts"], plugins: [pluginTeacss()] });
 * ```
 *
 * - `import "virtual:teacss.css"` (or `"teacss.css"`) resolves to the generated
 *   utilities — scanned from the project's content (the CSS entry's `@source`,
 *   else the default globs).
 * - every `.css` gets `@apply` / `@screen` / `theme()` / `icon()` inlined (the
 *   directive transformer fast-bails when none are present).
 *
 * Configuration comes from the CSS entry (`index.css` with `@preset` / `@source`
 * / `@custom`) or an inline `UserConfig` — there is no `teacss.config.*` file.
 * Like `@teacss/rsbuild`, this path does not run source transformers (so the
 * `:css:` compile-class transform is not applied here).
 */
export function pluginTeacss(configOrPath?: UserConfig<object> | string, defaults: UserConfigDefaults = {}): BunPlugin {
  return {
    name: "teacss",
    async setup(build) {
      const ctx = createContext<UserConfig<object>>(configOrPath, {
        ...defaults,
        // Inline `@apply` (+ `@screen` / `theme()` / `icon()`) in `.css` files.
        transformers: [...(defaults.transformers ?? []), transformerDirectives()],
      });
      const root = build.config.root ?? process.cwd();
      await ctx.updateRoot(root);
      await ctx.ready;
      const pendingLoads = new Set<Promise<unknown>>();
      const transformedModules = new Set<string>();
      let initialBuild = true;

      async function trackLoad<T>(load: () => Promise<T>): Promise<T> {
        const pending = load();
        pendingLoads.add(pending);
        try {
          return await pending;
        } finally {
          pendingLoads.delete(pending);
        }
      }

      build.onStart(async () => {
        if (initialBuild) {
          initialBuild = false;
          return;
        }

        await Promise.allSettled(pendingLoads);
        for (const id of transformedModules) await ctx.extract("", id);
        transformedModules.clear();
        await ctx.reloadConfig();
      });

      // `virtual:teacss.css` / `teacss.css` → generated utilities.
      build.onResolve({ filter: ENTRY_RE }, () => ({ path: "teacss.css", namespace: NAMESPACE }));
      build.onLoad({ filter: /.*/, namespace: NAMESPACE }, () =>
        trackLoad(async () => {
          const config = await ctx.getConfig();
          const globs = config.content?.filesystem ?? defaultFilesystemGlobs;
          const files = await glob(globs, { cwd: root, absolute: true, ignore: DEFAULT_IGNORE });
          const extracted = await Promise.all(
            files.map(async (file) => {
              const source = await readSourceFile(file);
              return ctx.generator.applyExtractors(source, file, new Set<string>());
            }),
          );
          const tokens = new Set<string>();
          for (const fileTokens of extracted) {
            for (const token of fileTokens) tokens.add(token);
          }
          const { css } = await ctx.generator.generate(tokens, { minify: false });
          return { contents: css, loader: "css" as const };
        }),
      );

      // Every `.css` → inline the authoring directives.
      build.onLoad({ filter: CSS_RE }, (args) =>
        trackLoad(async () => {
          const code = await readFile(args.path, "utf8");
          transformedModules.add(args.path);
          const transformed = await applyTransformerPipeline(ctx, code, args.path);
          return { contents: transformed?.code ?? code, loader: "css" as const };
        }),
      );
    },
  };
}
