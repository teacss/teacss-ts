/** @type {import("tsdown").UserConfig} */
export const packageBuildDefaults = {
  clean: true,
  dts: true,
  exports: true,
  fixedExtension: false,
  format: ["esm"],
  minify: true,
  outExtensions: () => ({
    dts: ".d.ts",
    js: ".js",
  }),
  sourcemap: false,
  treeshake: true,
};
