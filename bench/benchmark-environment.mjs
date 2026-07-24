import { readFile } from "node:fs/promises";
import { cpus, machine, platform, release, totalmem } from "node:os";
import process from "node:process";
import { repositoryEnvironment } from "./repository-state.mjs";

export async function readPackageVersions(paths) {
  const entries = await Promise.all(
    Object.entries(paths).map(async ([name, path]) => {
      const manifest = JSON.parse(await readFile(path, "utf8"));
      return [name, manifest.version];
    }),
  );
  return Object.fromEntries(entries);
}

export function createBenchmarkEnvironment({ browser, includeHostMetadata = false, repository, runtime, versions }) {
  return {
    ...(browser === undefined ? {} : { browser }),
    buildArtifactsSha256: process.env.TEACSS_BENCH_BUILD_SHA256 ?? null,
    ...(includeHostMetadata ? { cpu: cpus()[0]?.model ?? "unknown" } : {}),
    dependencyArtifactsSha256: process.env.TEACSS_BENCH_DEPENDENCIES_SHA256 ?? null,
    ...repositoryEnvironment(repository),
    ...(includeHostMetadata
      ? {
          machine: machine(),
          memoryBytes: totalmem(),
        }
      : {}),
    platform: `${platform()} ${release()}`,
    runtime,
    ...(runtime.name === "node" ? { node: runtime.version, nodeBinary: runtime.executable } : { bun: runtime.version, bunBinary: runtime.executable }),
    versions,
  };
}
