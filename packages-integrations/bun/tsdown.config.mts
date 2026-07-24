import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  format: ["esm"],
  platform: "node",
  // Runtime deps + the `bun` built-in are never bundled.
  deps: { neverBundle: ["@teacss/core", "@teacss/directives", "@teacss/runtime", "tinyglobby", "bun"] },
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  dts: true,
  fixedExtension: false,
  outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
});
