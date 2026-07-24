import { defineConfig } from "tsdown";

export default defineConfig({
  entry: [
    //
    "src/index.ts",
    "src/browser.ts",
    "src/core.ts",
    "src/merge.ts",
  ],
  deps: {
    neverBundle: ["@iconify/types"],
  },
  format: ["esm"],
  sourcemap: false,
  treeshake: true,
  exports: {
    customExports(exports) {
      return {
        ...exports,
        ".": {
          browser: exports["./browser"],
          default: exports["."],
        },
      };
    },
  },
  minify: true,
  clean: true,
  dts: true,
  fixedExtension: false,
  outExtensions: () => ({
    js: ".js",
    dts: ".d.ts",
  }),
});
