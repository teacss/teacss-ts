import type { UserConfig } from "@teacss/core";
import type { LightningCSSOptions } from "vite";

export interface TeacssVitePluginConfig<Theme extends object = object> extends UserConfig<Theme> {
  /**
   * Generation mode. Only `global` is supported (a single virtual stylesheet
   * collecting every utility found across the project).
   *
   * @default "global"
   */
  mode?: "global";
  /**
   * Drive Vite's CSS pipeline with **lightningcss** instead of PostCSS + esbuild:
   * sets `css.transformer: "lightningcss"` (replaces PostCSS) and
   * `build.cssMinify: "lightningcss"` (replaces esbuild's CSS minifier). On by
   * default — pass `false` to keep Vite's PostCSS + esbuild pipeline, or an
   * object to forward lightningcss options (e.g. `targets`, `drafts`). Only
   * fields you haven't set yourself are touched, so an explicit
   * `css.transformer` / `build.cssMinify` always wins.
   *
   * @default true
   */
  lightningcss?: boolean | LightningCSSOptions;
}
