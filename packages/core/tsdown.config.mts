import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  deps: {
    neverBundle: ["unconfig", "magic-string"],
  },
  format: ["esm"],
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  dts: true,
  failOnWarn: true,
  fixedExtension: false,
  outExtensions: () => ({
    js: ".js",
    dts: ".d.ts",
  }),
});
