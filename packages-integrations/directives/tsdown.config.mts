import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    core: "src/core.ts",
    index: "src/index.ts",
  },
});
