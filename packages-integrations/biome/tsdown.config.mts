import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  format: ["esm"],
  platform: "node",
  // The engine helpers stay external.
  deps: { neverBundle: ["@teacss/core"] },
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  dts: true,
  fixedExtension: false,
  outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
});
