import { defineConfig } from "tsdown";

// Engine + lightningcss + tinyglobby stay external (declared deps), so the
// runtime dynamic imports in src/plugin.ts resolve at the consumer, not bundled.
export default defineConfig({
  entry: { index: "src/index.ts" },
  format: ["esm"],
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  dts: true,
  sourcemap: false,
  fixedExtension: false,
  outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
});
