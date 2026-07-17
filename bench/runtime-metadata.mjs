import { spawnSync } from "node:child_process";
import process from "node:process";

const RUNTIME_PROBE = `
const bunVersion = process.versions?.bun;
process.stdout.write(JSON.stringify(bunVersion
  ? { name: "bun", nodeCompatibilityVersion: process.version, version: bunVersion }
  : { name: "node", version: process.version }));
`;

function assertNonEmptyString(value, label) {
  if (typeof value !== "string" || value.length === 0) throw new Error(`invalid runtime metadata: ${label} must be a non-empty string`);
}

function validateRuntimeMetadata(metadata, executable) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) throw new Error("invalid runtime metadata: expected an object");
  if (metadata.name !== "node" && metadata.name !== "bun") throw new Error(`unsupported runtime: ${String(metadata.name)}`);
  assertNonEmptyString(metadata.version, "version");
  if (metadata.name === "bun") assertNonEmptyString(metadata.nodeCompatibilityVersion, "nodeCompatibilityVersion");
  const expectedKeys = metadata.name === "bun" ? ["name", "nodeCompatibilityVersion", "version"] : ["name", "version"];
  if (JSON.stringify(Object.keys(metadata).toSorted()) !== JSON.stringify(expectedKeys)) throw new Error("invalid runtime metadata: unexpected fields");
  return {
    executable,
    name: metadata.name,
    ...(metadata.name === "bun" ? { nodeCompatibilityVersion: metadata.nodeCompatibilityVersion } : {}),
    version: metadata.version,
  };
}

export function currentRuntimeMetadata() {
  const bunVersion = process.versions.bun;
  return validateRuntimeMetadata(bunVersion ? { name: "bun", nodeCompatibilityVersion: process.version, version: bunVersion } : { name: "node", version: process.version }, process.execPath);
}

export function inspectRuntime(executable) {
  assertNonEmptyString(executable, "executable");
  const child = spawnSync(executable, ["--eval", RUNTIME_PROBE], { encoding: "utf8" });
  if (child.error || child.status !== 0) {
    const detail = child.error?.message ?? child.stderr?.trim() ?? child.stdout?.trim() ?? `exit ${child.status ?? "signal"}`;
    throw new Error(`unable to inspect runtime ${executable}: ${detail}`);
  }

  let metadata;
  try {
    metadata = JSON.parse(child.stdout.trim());
  } catch {
    throw new Error(`invalid runtime metadata from ${executable}`);
  }
  return validateRuntimeMetadata(metadata, executable);
}
