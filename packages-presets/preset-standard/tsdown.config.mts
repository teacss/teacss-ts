import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    constants: "src/constants.ts",
    index: "src/index.ts",
  },
  deps: {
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
