import { defineConfig } from "tsdown";

export default defineConfig({
  entry: [
    //
    "src/index.ts",
    "src/browser.ts",
    "src/core.ts",
  ],
  deps: {
    // Icon data stays an installed dependency instead of being copied into the
    // published bundle, so consumers dedupe and update it like any other package.
    neverBundle: ["@iconify/types", "@iconify-json/bxl", "@iconify-json/lucide", "@iconify-json/flagpack", "@iconify-json/cryptocurrency-color", "@iconify-json/carbon"],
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
