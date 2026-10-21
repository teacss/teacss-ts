import { expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ensureFreshBuild } from "../../../scripts/test-build-cache";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..");
const service = join(here, "..", "dist", "index.js");

ensureFreshBuild({
  command: ["bun", "run", "--filter", "@teacss/language-service", "build"],
  cwd: repoRoot,
  output: service,
  inputs: [join(here, "..", "src"), join(here, "..", "package.json"), join(here, "..", "tsdown.config.mts"), join(repoRoot, "package.json")],
  missingMessage: "[node-runtime.test] dist/index.js missing after `bun run --filter @teacss/language-service build`",
});

it("formats CSS from the built package under Node", () => {
  const script = `
    import { getPrettiedCSS } from ${JSON.stringify(pathToFileURL(service).href)};
    const generator = { generate: async () => ({ css: ".p\\\\:4{padding:1rem;}" }) };
    try {
      const result = await getPrettiedCSS(generator, "p:4", -1);
      process.stdout.write(result.prettified);
    } catch (error) {
      process.stderr.write(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    }
  `;
  // The opt-in engine stats line is a diagnostic, not a child failure.
  const { TEACSS_ENGINE_STATS: _stats, ...env } = process.env;
  const result = spawnSync("node", ["--input-type=module", "--eval", script], { encoding: "utf8", env });

  expect({ status: result.status, stdout: result.stdout, stderr: result.stderr }).toEqual({
    status: 0,
    stdout: ".p\\:4 {\n  padding: 1rem;\n}\n",
    stderr: "",
  });
});
