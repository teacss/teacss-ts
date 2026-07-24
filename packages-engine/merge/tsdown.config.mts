import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    index: "src/index.ts",
  },
  deps: {
    // Inline only the tree-shaken token/group helpers so browser consumers do
    // not load Core's Node-oriented root entry.
    alwaysBundle: ["@teacss/core"],
  },
  failOnWarn: true,
});
