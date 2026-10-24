import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "internal/bundled-assets": "src/internal/bundled-assets.ts",
    "internal/compile-cache": "src/internal/compile-cache.ts",
    "source-generation": "src/generation.ts",
  },
  deps: {
    // Keep workspace packages external so they resolve from node_modules with
    // their own data files intact (e.g. @teacss/config -> jiti's babel.cjs).
    neverBundle: ["@teacss/core", "@teacss/config"],
  },
  format: ["esm"],
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  dts: true,
  fixedExtension: false,
  outExtensions: () => ({
    js: ".js",
    dts: ".d.ts",
  }),
});
