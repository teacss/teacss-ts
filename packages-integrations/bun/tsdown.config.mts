import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    index: "src/index.ts",
  },
  platform: "node",
  // Runtime deps + the `bun` built-in are never bundled.
  deps: { neverBundle: ["@teacss/core", "@teacss/directives", "@teacss/runtime", "tinyglobby", "bun"] },
});
