import { readFile } from "node:fs/promises";
import process from "node:process";
import type { UserConfig, UserConfigDefaults } from "@teacss/core";
import transformerDirectives from "@teacss/directives";
import { applyTransformers, createContext, defaultFilesystemGlobs } from "@teacss/runtime";
import type { BunPlugin } from "bun";
import { glob } from "tinyglobby";

/** Ids that resolve to the generated TeaCSS utility stylesheet. */
const ENTRY_RE = /^(?:virtual:)?teacss\.css$/;
const CSS_RE = /\.css$/;
const NAMESPACE = "teacss";
const DEFAULT_IGNORE = ["**/node_modules/**", "**/dist/**", "**/build/**"];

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
  const ctx = createContext<UserConfig<object>>(configOrPath, {
    ...defaults,
    // Inline `@apply` (+ `@screen` / `theme()` / `icon()`) in `.css` files.
    transformers: [...(defaults.transformers ?? []), transformerDirectives()],
  });

  return {
    name: "teacss",
    async setup(build) {
      const root = build.config.root ?? process.cwd();
      await ctx.updateRoot(root);
      await ctx.ready;

      // `virtual:teacss.css` / `teacss.css` → generated utilities.
      build.onResolve({ filter: ENTRY_RE }, () => ({ path: "teacss.css", namespace: NAMESPACE }));
      build.onLoad({ filter: /.*/, namespace: NAMESPACE }, async () => {
        const config = await ctx.getConfig();
        const globs = config.content?.filesystem ?? defaultFilesystemGlobs;
        const files = await glob(globs, { cwd: root, absolute: true, ignore: DEFAULT_IGNORE });
        const sources = await Promise.all(files.map((file) => readFile(file, "utf8").catch(() => "")));
        const { css } = await ctx.generator.generate(sources.join("\n"), { minify: false });
        return { contents: css, loader: "css" };
      });

      // Every `.css` → inline the authoring directives.
      build.onLoad({ filter: CSS_RE }, async (args) => {
        const code = await readFile(args.path, "utf8");
        const pre = await applyTransformers(ctx, code, args.path, "pre");
        const def = await applyTransformers(ctx, pre?.code ?? code, args.path, "default");
        const post = await applyTransformers(ctx, def?.code ?? pre?.code ?? code, args.path, "post");
        return { contents: (post ?? def ?? pre)?.code ?? code, loader: "css" };
      });
    },
  };
}
