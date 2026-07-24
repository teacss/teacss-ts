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
    onlyBundle: ["fzf", "lru-cache"],
    dts: { neverBundle: ["@teacss/language-service"] },
  },
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  // The side-effect-only server entry is executable code, not a typed API.
  dts: { entry: ["src/index.ts"] },
  fixedExtension: false,
  outExtensions: () => ({
    js: ".js",
    dts: ".d.ts",
  }),
});
