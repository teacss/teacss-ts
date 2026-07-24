import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    index: "src/index.ts",
  },
  platform: "node",
  // `astro` and `vite` are peers; `@teacss/vite` is a runtime dep — never bundled.
  deps: { neverBundle: ["astro", "vite", "@teacss/vite"] },
});
