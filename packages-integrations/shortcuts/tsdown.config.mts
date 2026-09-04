import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  format: ["esm"],
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  dts: true,
  // Resolve @teacss/* as package externals here, not through the root
  // tsconfig paths, so declaration emit never reaches into sibling sources.
  tsconfig: "tsconfig.build.json",
  failOnWarn: true,
  // TypeScript 7 uses tsgo; suppress only its known experimental-API warning.
  suppressWarnings: ["TypeScript 7.0 does not yet have a stable API and is experimental. Some options will be unavailable."],
  fixedExtension: false,
  outExtensions: () => ({
    js: ".js",
    dts: ".d.ts",
  }),
});
