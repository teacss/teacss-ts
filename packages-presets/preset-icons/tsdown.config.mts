import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: [
    //
    "src/index.ts",
    "src/browser.ts",
    "src/core.ts",
    "src/merge.ts",
  ],
  deps: {
    neverBundle: ["@iconify/types"],
  },
  exports: {
    customExports(exports) {
      return {
        ...exports,
        ".": {
          browser: exports["./browser"],
          default: exports["."],
        },
      };
    },
  },
});
