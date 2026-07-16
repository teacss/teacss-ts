import tailwindcss from "@tailwindcss/vite";
import { pluginTeacss } from "../packages-integrations/vite/dist/index.js";

function frameworkPlugins(side, mode) {
  if (side === "tailwind") {
    return tailwindcss(mode === "normalized" ? { optimize: false } : undefined);
  }
  if (mode === "defaults") return pluginTeacss();
  return pluginTeacss({ lightningcss: false });
}

export function createViteConfig({ mode, outDir, root, side = "tailwind" }) {
  if (side !== "tailwind" && side !== "teacss") {
    throw new TypeError(`side must be tailwind or teacss; received ${side}`);
  }
  if (mode !== "defaults" && mode !== "normalized") {
    throw new TypeError(`mode must be defaults or normalized; received ${mode}`);
  }

  return {
    appType: "spa",
    build: {
      copyPublicDir: false,
      cssCodeSplit: false,
      emptyOutDir: true,
      outDir,
      reportCompressedSize: false,
      sourcemap: false,
      ...(mode === "normalized" ? { cssMinify: "lightningcss" } : {}),
    },
    cacheDir: `${outDir}.vite-cache`,
    clearScreen: false,
    configFile: false,
    ...(mode === "normalized" ? { css: { transformer: "lightningcss" } } : {}),
    logLevel: "silent",
    plugins: frameworkPlugins(side, mode),
    root,
  };
}
