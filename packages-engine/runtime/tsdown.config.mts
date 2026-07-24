import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    index: "src/index.ts",
    "source-generation": "src/source-generation.ts",
  },
  deps: {
    // Keep workspace packages external so they resolve from node_modules with
    // their own data files intact (e.g. @teacss/config -> jiti's babel.cjs).
    neverBundle: ["@teacss/core", "@teacss/config"],
  },
});
