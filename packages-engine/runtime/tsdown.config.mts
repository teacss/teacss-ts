import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  deps: {
    // Keep workspace packages external so they resolve from node_modules with
    // their own data files intact (e.g. @teacss/config -> jiti's babel.cjs).
    neverBundle: ["@teacss/core", "@teacss/config", "@teacss/shared"],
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
