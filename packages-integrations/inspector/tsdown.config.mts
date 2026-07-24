import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

// Node half only — the server middleware + Vite plugin. The React client is a
// separate `vite build` (see vite.config.ts) that emits to `dist/client`, which
// the middleware serves statically. Keep `vite`/`sirv` external (peer / runtime).
export default defineConfig({
  ...packageBuildDefaults,
  entry: {
    index: "src/index.ts",
  },
  platform: "node",
  deps: {
    neverBundle: ["vite", "sirv"],
  },
});
