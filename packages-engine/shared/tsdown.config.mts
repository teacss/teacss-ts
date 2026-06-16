import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  deps: {
    // `jiti` (via unconfig) lazy-requires its own `dist/babel.cjs`, which breaks
    // once inlined. Keep it external so it resolves from node_modules with its
    // data files intact (declared as a dependency).
    neverBundle: ["@teacss/core", "jiti"],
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
