import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    index: "src/index.ts",
    server: "src/server.ts",
  },
  // Bundle the language service into the executable server entry. Keep its
  // declaration reference external for the public library entry.
  deps: {
    alwaysBundle: ["@teacss/language-service"],
    onlyBundle: ["fzf", "lru-cache"],
    dts: { neverBundle: ["@teacss/language-service"] },
  },
  // The side-effect-only server entry is executable code, not a typed API.
  dts: { entry: ["src/index.ts"] },
});
