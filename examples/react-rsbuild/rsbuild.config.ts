import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginTeacss } from "teacss/rsbuild";

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  source: {
    entry: {
      index: "./src/index.tsx",
    },
  },
  html: {
    template: "./index.html",
  },
  plugins: [pluginReact(), pluginTeacss({ cwd: root })],
});
