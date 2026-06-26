import { defineConfig } from "vite";

// Builds the React client SPA → `dist/client`, which the node middleware serves
// statically. `base` matches the mount path (CLIENT_BASE) so built asset URLs
// resolve when the app is served from `/__teacss/`. JSX uses the automatic
// runtime (no @vitejs/plugin-react needed for a build-only client).
export default defineConfig({
  root: "client",
  base: "/__teacss/",
  esbuild: { jsx: "automatic" },
  build: {
    outDir: "../dist/client",
    emptyOutDir: true,
  },
});
