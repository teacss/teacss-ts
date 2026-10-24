import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { enableNodeCompileCache } from "./compile-cache";

test("enabling is idempotent and safe on every runtime", () => {
  enableNodeCompileCache();
  enableNodeCompileCache();
});

test("a node process that loads the built helper gets a compile cache directory", () => {
  const helper = join(import.meta.dir, "../../dist/internal/compile-cache.js");
  const script = `import { enableNodeCompileCache } from ${JSON.stringify(helper)};
enableNodeCompileCache();
const { getCompileCacheDir } = await import("node:module");
console.log(typeof getCompileCacheDir === "function" ? (getCompileCacheDir() ?? "") : "unsupported");`;
  const result = spawnSync("node", ["--input-type=module", "-e", script], { encoding: "utf8", timeout: 30000, env: { ...process.env, NODE_COMPILE_CACHE: undefined, NODE_DISABLE_COMPILE_CACHE: undefined } });
  expect(result.status).toBe(0);
  expect(result.stdout.trim()).not.toBe("");
  expect(result.stdout.trim()).not.toBe("unsupported");
});

test("NODE_DISABLE_COMPILE_CACHE is honored without an error", () => {
  const helper = join(import.meta.dir, "../../dist/internal/compile-cache.js");
  const script = `import { enableNodeCompileCache } from ${JSON.stringify(helper)};
enableNodeCompileCache();
const { getCompileCacheDir } = await import("node:module");
console.log(JSON.stringify(getCompileCacheDir?.() ?? null));`;
  const result = spawnSync("node", ["--input-type=module", "-e", script], { encoding: "utf8", timeout: 30000, env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: "1" } });
  expect(result.status).toBe(0);
  expect(result.stdout.trim()).toBe("null");
});
