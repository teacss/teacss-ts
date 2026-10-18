import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    server: "src/server.ts",
  },
  format: ["esm"],
  // Bundle the language service into the executable server entry. Keep its
  // declaration reference external for the public library entry.
  deps: {
    alwaysBundle: ["@teacss/language-service"],
    onlyBundle: ["consola", "fzf", "lru-cache", "pathe", "picomatch", "unplugin-utils"],
    dts: { neverBundle: ["@teacss/language-service"] },
  },
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  // Keep declarations beside both public code exports. The server declaration
  // is intentionally empty, but lets TypeScript resolve the side-effect entry.
  dts: { entry: ["src/index.ts", "src/server.ts"] },
  fixedExtension: false,
  outExtensions: () => ({
    js: ".js",
    dts: ".d.ts",
  }),
});
