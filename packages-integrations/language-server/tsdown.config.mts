import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    server: "src/server.ts",
  },
  format: ["esm"],
  // `jiti` (via @teacss/shared → unconfig) lazy-requires its own data files;
  // keep it external so the standalone server resolves it from node_modules.
  deps: { neverBundle: ["jiti"] },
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
