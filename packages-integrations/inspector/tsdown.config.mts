import { defineConfig } from "tsdown";

// Node half only — the server middleware + Vite plugin. The React client is a
// separate `vite build` (see vite.config.ts) that emits to `dist/client`, which
// the middleware serves statically. Keep `vite`/`sirv` external (peer / runtime).
export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  format: ["esm"],
  platform: "node",
  deps: {
    neverBundle: ["vite", "sirv"],
  },
  sourcemap: false,
  treeshake: true,
  exports: true,
  minify: true,
  clean: true,
  dts: true,
  fixedExtension: false,
  outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
});
