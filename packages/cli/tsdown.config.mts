import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    cli: "src/cli.ts",
  },
  exports: {
    exclude: ["cli"],
  },
  minify: true,
  clean: true,
  dts: true,
  failOnWarn: true,
});
