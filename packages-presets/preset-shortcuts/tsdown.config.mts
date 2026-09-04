import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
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
