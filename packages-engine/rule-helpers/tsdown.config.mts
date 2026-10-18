import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    constants: "src/constants.ts",
    "css-syntax": "src/css-syntax.ts",
    "css-value-syntax": "src/css-value-syntax.ts",
    index: "src/index.ts",
    "internal/easing": "src/internal/easing.ts",
    "value-resolvers": "src/value-resolvers.ts",
  },
  deps: {
    neverBundle: ["@teacss/core"],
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
