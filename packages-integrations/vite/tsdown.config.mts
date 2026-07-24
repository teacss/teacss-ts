import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    index: "src/index.ts",
  },
  platform: "node",
  // `vite` is a peer dependency, never bundled.
  deps: { neverBundle: ["vite"] },
});
