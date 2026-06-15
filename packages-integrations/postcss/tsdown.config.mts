import { defineConfig } from "tsdown";

export default defineConfig([
  {
    entry: ["src/esm.ts"],
    clean: true,
    dts: true,
    exports: true,
  },
  {
    entry: {
      index: "src/index.ts",
    },
    deps: {
      neverBundle: [/postcss\/esm/],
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
    outputOptions: {
      exports: "named",
    },
  },
]);
