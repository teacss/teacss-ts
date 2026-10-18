import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    core: "src/core.ts",
    index: "src/index.ts",
    "internal/easing": "src/internal/easing.ts",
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
