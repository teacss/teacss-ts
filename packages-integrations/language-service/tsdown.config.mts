import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    index: "src/index.ts",
  },
  platform: "node",
  deps: {
    alwaysBundle: ["@teacss/core"],
    onlyBundle: ["fzf", "lru-cache"],
    dts: {
      neverBundle: ["@teacss/autocomplete", "@teacss/config", "@teacss/core", "@teacss/preset-standard", "@teacss/runtime"],
    },
  },
});
