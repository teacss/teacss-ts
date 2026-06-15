import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  format: ["esm"],
  platform: "node",
  // `jiti` (via @teacss/shared → unconfig) lazy-loads its own data files; keep it
  // external so consumers resolve it from node_modules.
  deps: { neverBundle: ["jiti"] },
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  dts: true,
  fixedExtension: false,
  outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
});
