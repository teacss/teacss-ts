import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

// Engine + lightningcss + tinyglobby stay external (declared deps), so the
// runtime dynamic imports in src/index.ts resolve at the consumer, not bundled.
export default defineConfig({
  ...packageBuildDefaults,
  entry: { index: "src/index.ts" },
});
