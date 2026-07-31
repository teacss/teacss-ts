import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginTeacss } from "@teacss/rsbuild";

export default defineConfig({
  source: {
    entry: {
      index: "./src/index.tsx",
    },
  },
  html: {
    template: "./index.html",
  },
  plugins: [pluginReact(), pluginTeacss()],
});
