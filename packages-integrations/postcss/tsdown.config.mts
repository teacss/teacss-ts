import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig([
  {
    entry: ["src/esm.ts"],
    clean: true,
    dts: true,
    exports: true,
  },
  {
    ...packageBuildDefaults,
    entry: {
      index: "src/index.ts",
    },
    deps: {
      neverBundle: [/postcss\/esm/],
    },
    outputOptions: {
      exports: "named",
    },
  },
]);
