import { expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureFreshBuild } from "../../../scripts/test-build-cache";

const here = dirname(fileURLToPath(import.meta.url));
const packageRoot = join(here, "..");
const repoRoot = join(packageRoot, "..", "..");
const serverRuntime = join(packageRoot, "dist", "server.js");
const serverDeclaration = join(packageRoot, "dist", "server.d.ts");

ensureFreshBuild({
  command: ["bun", "run", "--filter", "@teacss/language-server", "build"],
  cwd: repoRoot,
  output: serverRuntime,
  inputs: [join(packageRoot, "src"), join(packageRoot, "package.json"), join(packageRoot, "tsdown.config.mts")],
  missingMessage: "[packaging.test] dist/server.js missing after `bun run --filter @teacss/language-server build`",
});

it("publishes a declaration beside the public server subpath", () => {
  const manifest = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8"));

  expect(manifest.exports["./server"]).toEqual("./dist/server.js");
  expect(existsSync(serverDeclaration)).toEqual(true);
});
