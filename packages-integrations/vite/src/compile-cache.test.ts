import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

test("importing the plugin in a node process turns on the compile cache", () => {
  const entry = join(import.meta.dir, "../dist/index.js");
  const script = `await import(${JSON.stringify(entry)});
const { getCompileCacheDir } = await import("node:module");
console.log(getCompileCacheDir?.() ?? "");`;
  const result = spawnSync("node", ["--input-type=module", "-e", script], { encoding: "utf8", timeout: 60000, env: { ...process.env, NODE_COMPILE_CACHE: undefined, NODE_DISABLE_COMPILE_CACHE: undefined } });
  expect(result.status).toBe(0);
  expect(result.stdout.trim()).not.toBe("");
});
