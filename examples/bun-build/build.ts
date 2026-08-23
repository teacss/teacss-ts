import { pluginTeacss } from "@teacss/bun";

const result = await Bun.build({
  root: import.meta.dir,
  entrypoints: ["./src/index.ts"],
  outdir: "./dist",
  plugins: [pluginTeacss()],
});

if (!result.success) throw new AggregateError(result.logs, "Bun Build example failed");
