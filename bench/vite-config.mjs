async function frameworkPlugins(side, mode) {
  if (side === "tailwind") {
    const { default: tailwindcss } = await import("@tailwindcss/vite");
    return tailwindcss(mode === "normalized" ? { optimize: false } : undefined);
  }
  const { pluginTeacss } = await import("../packages-integrations/vite/dist/index.js");
  if (mode === "defaults") return pluginTeacss();
  return pluginTeacss({ lightningcss: false });
}

export async function createViteConfig({ mode, outDir, root, side = "tailwind" }, { loadPlugins = frameworkPlugins } = {}) {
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
    plugins: await loadPlugins(side, mode),
    root,
  };
}
