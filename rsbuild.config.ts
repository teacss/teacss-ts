import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginSvgr } from "@rsbuild/plugin-svgr";
import postcssConfig from "./postcss.config";

export default defineConfig({
  tools: {
    postcss: {
      postcssOptions: postcssConfig,
    },
    rspack: {
      resolve: { fallback: { crypto: false, fs: false } },
    },
  },
  plugins: [pluginSvgr(), pluginReact()],
  output: {
    charset: "utf8",
    distPath: { root: "build" },
  },
});
