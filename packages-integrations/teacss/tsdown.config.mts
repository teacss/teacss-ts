import { defineConfig } from "tsdown";
import { packageBuildDefaults } from "../../scripts/tsdown-defaults.mjs";

export default defineConfig({
  ...packageBuildDefaults,
  // One entry per subpath export. The files are pure re-exports of the workspace
  // packages, so those are never bundled — `teacss/vite` resolves to `@teacss/vite`
  // at runtime, etc.
  entry: {
    index: "src/index.ts",
    core: "src/core.ts",
    vite: "src/vite.ts",
    postcss: "src/postcss.ts",
    astro: "src/astro.ts",
    rsbuild: "src/rsbuild.ts",
    bun: "src/bun.ts",
    "preset-standard": "src/preset-standard.ts",
    "preset-icons": "src/preset-icons.ts",
  },
  platform: "node",
  deps: {
    neverBundle: ["@teacss/core", "@teacss/merge", "@teacss/preset-standard", "@teacss/preset-standard/merge", "@teacss/preset-icons", "@teacss/preset-icons/merge", "@teacss/vite", "@teacss/postcss", "@teacss/astro", "@teacss/rsbuild", "@teacss/bun"],
  },
});
