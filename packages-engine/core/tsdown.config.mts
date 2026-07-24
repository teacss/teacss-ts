import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    index: "src/index.ts",
  },
  failOnWarn: true,
});
