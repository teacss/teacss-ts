import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    constants: "src/constants.ts",
    index: "src/index.ts",
    // Light subpath for the runtime merger — pull only the internal conflict
    // table / pre-bound `cn`, not the preset's rules/theme/transformers.
    merge: "src/merge.ts",
  },
  deps: {
    // The lightweight merge entry uses a tree-shaken rule helper at runtime.
    // Inline it so the browser-safe merger never reaches the authoring package.
    alwaysBundle: ["@teacss/rule-helpers", "@teacss/rule-helpers/constants", "@teacss/rule-helpers/css-value-syntax", "@teacss/rule-helpers/value-resolvers"],
    dts: { neverBundle: ["@teacss/rule-helpers"] },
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
