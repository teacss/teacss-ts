import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginSvgr } from "@rsbuild/plugin-svgr";
import { pluginTeacss } from "@teacss/rsbuild";

const root = dirname(fileURLToPath(import.meta.url));

// TeaCSS is applied via the postcss-free path: pluginTeacss reads the entry
// directives from `index.css` (@presets / @source / @teacss), generates utilities
// through @teacss/core, and optimizes with lightningcss (minify + vendor
// prefixing). Preset entries are watched too, so workspace package rebuilds
// regenerate the stylesheet in dev. No PostCSS, no teacss.config.ts. `cwd` is
// the base for @source globs.
export default defineConfig({
  tools: {
    rspack: {
      resolve: { fallback: { crypto: false, fs: false } },
    },
  },
  plugins: [pluginSvgr(), pluginReact(), pluginTeacss({ cwd: root })],
  output: {
    charset: "utf8",
    distPath: { root: "build" },
  },
});
