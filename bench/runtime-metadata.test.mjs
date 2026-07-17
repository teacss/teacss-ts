import { afterEach, describe, expect, it } from "bun:test";
import { chmod, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { currentRuntimeMetadata, inspectRuntime } from "./runtime-metadata.mjs";

const temporaryRoots = [];

afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { force: true, recursive: true })));
});

async function runtimeShim(metadata) {
  const root = await mkdtemp(join(tmpdir(), "teacss-runtime-metadata-test-"));
  temporaryRoots.push(root);
  const executable = join(root, "runtime");
  await writeFile(executable, `#!/bin/sh\nprintf '%s\\n' '${JSON.stringify(metadata)}'\n`);
  await chmod(executable, 0o755);
  return executable;
}

describe("benchmark runtime metadata", () => {
  it("describes the current executable without calling Bun Node", () => {
    const metadata = currentRuntimeMetadata();
    const bunVersion = process.versions.bun;

    expect(metadata).toEqual(bunVersion ? { executable: process.execPath, name: "bun", nodeCompatibilityVersion: process.version, version: bunVersion } : { executable: process.execPath, name: "node", version: process.version });
  });

  it("inspects Node and Bun executables through an eval probe", async () => {
    const node = await runtimeShim({ name: "node", version: "v22.17.0" });
    const bun = await runtimeShim({ name: "bun", nodeCompatibilityVersion: "v24.3.0", version: "1.3.0" });

    expect(inspectRuntime(node)).toEqual({ executable: node, name: "node", version: "v22.17.0" });
    expect(inspectRuntime(bun)).toEqual({ executable: bun, name: "bun", nodeCompatibilityVersion: "v24.3.0", version: "1.3.0" });
  });

  it("fails closed on malformed or unrecognized probe output", async () => {
    const malformed = await runtimeShim("not-runtime-metadata");
    const unknown = await runtimeShim({ name: "deno", version: "2.0.0" });
    const incompleteBun = await runtimeShim({ name: "bun", version: "1.3.0" });
    const extendedNode = await runtimeShim({ name: "node", noisy: true, version: "v22.17.0" });

    expect(() => inspectRuntime(malformed)).toThrow("invalid runtime metadata");
    expect(() => inspectRuntime(unknown)).toThrow("unsupported runtime");
    expect(() => inspectRuntime(incompleteBun)).toThrow("nodeCompatibilityVersion");
    expect(() => inspectRuntime(extendedNode)).toThrow("invalid runtime metadata");
  });
});
