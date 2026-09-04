import { defineConfig } from "tsdown";

export default defineConfig({
  // One entry per subpath export. The facade packages are never bundled.
  entry: {
    index: "src/index.ts",
    core: "src/core.ts",
    "preset-articles": "src/preset-articles.ts",
    "preset-standard": "src/preset-standard.ts",
    "preset-icons": "src/preset-icons.ts",
    "preset-shortcuts": "src/preset-shortcuts.ts",
  },
  format: ["esm"],
  platform: "node",
  deps: {
    neverBundle: ["@teacss/core", "@teacss/classes", "@teacss/preset-articles", "@teacss/preset-standard", "@teacss/preset-standard/constants", "@teacss/preset-standard/merge", "@teacss/preset-icons", "@teacss/preset-icons/merge", "@teacss/preset-shortcuts"],
  },
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  dts: true,
  fixedExtension: false,
  outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
});
