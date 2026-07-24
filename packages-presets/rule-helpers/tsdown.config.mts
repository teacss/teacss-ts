import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    constants: "src/constants.ts",
    index: "src/index.ts",
  },
  deps: {
    neverBundle: ["@teacss/core"],
  },
});
