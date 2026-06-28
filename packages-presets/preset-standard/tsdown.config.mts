import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    // Light subpaths for the runtime merger — pull only the conflict table /
    // pre-bound `cn`, not the preset's rules/theme/transformers.
    conflicts: "src/conflicts.ts",
    merge: "src/merge.ts",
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
