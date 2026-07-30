import { defineConfig } from "tsdown";

export default defineConfig({
  // One entry per subpath export. The files are pure re-exports of the workspace
  // packages, so those are never bundled — `teacss/vite` resolves to `@teacss/vite`
  // at runtime, etc.
  entry: {
    index: "src/index.ts",
    core: "src/core.ts",
    vite: "src/vite.ts",
    postcss: "src/postcss.ts",
    astro: "src/astro.ts",
    rsbuild: "src/rsbuild.ts",
    bun: "src/bun.ts",
    "preset-articles": "src/preset-articles.ts",
    "preset-standard": "src/preset-standard.ts",
    "preset-icons": "src/preset-icons.ts",
  },
  format: ["esm"],
  platform: "node",
  deps: {
    neverBundle: ["@teacss/core", "@teacss/classes", "@teacss/preset-articles", "@teacss/preset-standard", "@teacss/preset-standard/constants", "@teacss/preset-standard/merge", "@teacss/preset-icons", "@teacss/preset-icons/merge", "@teacss/vite", "@teacss/postcss", "@teacss/astro", "@teacss/rsbuild", "@teacss/bun"],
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
