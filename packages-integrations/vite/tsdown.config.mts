import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    impl: "src/impl.ts",
  },
  format: ["esm"],
  platform: "node",
  // `vite` is a peer dependency, never bundled.
  deps: { neverBundle: ["vite"] },
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  dts: true,
  fixedExtension: false,
  outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
});
