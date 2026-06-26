import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    // Separate, css-tree-free entry for the @custom diagnostics, so the LSP can
    // deep-import it (`@teacss/directives/diagnose`) without bundling css-tree.
    diagnose: "src/diagnoseCustom.ts",
  },
  deps: {
    neverBundle: ["magic-string"],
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
