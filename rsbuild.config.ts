import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginSvgr } from "@rsbuild/plugin-svgr";
import { pluginTeacss } from "./scripts/rsbuild-plugin-teacss.mjs";

const root = dirname(fileURLToPath(import.meta.url));

// TeaCSS is applied via the postcss-free path: pluginTeacss scans content,
// generates utilities through @teacss/core, and optimizes with lightningcss
// (minify + vendor prefixing). No PostCSS in this build.
export default defineConfig({
  tools: {
    rspack: {
      resolve: { fallback: { crypto: false, fs: false } },
    },
  },
  plugins: [pluginSvgr(), pluginReact(), pluginTeacss({ cwd: root, configPath: `${root}/teacss.config.ts` })],
  output: {
    charset: "utf8",
    distPath: { root: "build" },
  },
});
