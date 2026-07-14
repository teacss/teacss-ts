import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    server: "src/server.ts",
  },
  format: ["esm"],
  // Application bundle: inline everything (config now resolves from the CSS
  // entry — no unconfig/jiti, no css-tree, nothing with lazy-required data files).
  deps: {
    alwaysBundle: ["@teacss/language-service"],
    onlyBundle: ["consola", "fzf", "lru-cache"],
    dts: { neverBundle: ["@teacss/language-service"] },
  },
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  // tsdown 0.22.3 forwards this entry filter to rolldown-plugin-dts. The
  // side-effect-only server entry is executable code, not a typed API.
  dts: { entry: ["src/index.ts"] },
  fixedExtension: false,
  outExtensions: () => ({
    js: ".js",
    dts: ".d.ts",
  }),
});
