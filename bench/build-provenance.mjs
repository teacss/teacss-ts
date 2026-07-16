import { createHash } from "node:crypto";
import { readdir, readFile, realpath, stat } from "node:fs/promises";
import { isAbsolute, join, relative, sep } from "node:path";

const PACKAGE_GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];

function sha256(content) {
  return createHash("sha256").update(content).digest("hex");
}

export function createBuildArtifactAttestation(inputFiles) {
  if (!Array.isArray(inputFiles) || inputFiles.length === 0) throw new Error("no TeaCSS build artifacts were found after the repository build");
  const seen = new Set();
  const files = inputFiles
    .map(({ content, path }) => {
      if (typeof path !== "string" || path.length === 0 || !Buffer.isBuffer(content)) throw new TypeError("build artifact entries require a path and Buffer content");
      if (seen.has(path)) throw new Error(`duplicate TeaCSS build artifact: ${path}`);
      seen.add(path);
      return { bytes: content.length, content, path, sha256: sha256(content) };
    })
    .toSorted((left, right) => left.path.localeCompare(right.path));
  const aggregate = createHash("sha256");
  for (const file of files) aggregate.update(file.path).update("\0").update(file.content).update("\0");
  return {
    fileCount: files.length,
    files: files.map(({ bytes, path, sha256 }) => ({ bytes, path, sha256 })),
    sha256: aggregate.digest("hex"),
    totalBytes: files.reduce((total, file) => total + file.bytes, 0),
  };
}

export function createDependencyArtifactAttestation(inputEntries) {
  if (!Array.isArray(inputEntries) || inputEntries.length === 0) throw new Error("no benchmark dependency artifacts were found after the frozen install");
  const seen = new Set();
  const entries = inputEntries
    .map((entry) => {
      if (typeof entry?.path !== "string" || entry.path.length === 0) throw new TypeError("dependency artifact entries require a path");
      if (seen.has(entry.path)) throw new Error(`duplicate benchmark dependency artifact: ${entry.path}`);
      seen.add(entry.path);
      if (entry.type === "file") {
        if (!Buffer.isBuffer(entry.content)) throw new TypeError(`dependency file ${entry.path} requires Buffer content`);
        return { bytes: entry.content.length, content: entry.content, path: entry.path, sha256: sha256(entry.content), type: "file" };
      }
      if (entry.type === "symlink") {
        if (typeof entry.target !== "string" || entry.target.length === 0 || !Buffer.isBuffer(entry.targetContent)) {
          throw new TypeError(`dependency symlink ${entry.path} requires a target path and Buffer target content`);
        }
        return {
          path: entry.path,
          target: entry.target,
          targetBytes: entry.targetContent.length,
          targetContent: entry.targetContent,
          targetSha256: sha256(entry.targetContent),
          type: "symlink",
        };
      }
      throw new TypeError(`unsupported benchmark dependency artifact type for ${entry.path}`);
    })
    .toSorted((left, right) => left.path.localeCompare(right.path));
  const aggregate = createHash("sha256");
  for (const entry of entries) {
    aggregate.update(entry.type).update("\0").update(entry.path).update("\0");
    if (entry.type === "file") aggregate.update(entry.content);
    else aggregate.update(entry.target).update("\0").update(entry.targetContent);
    aggregate.update("\0");
  }
  return {
    entries: entries.map((entry) => (entry.type === "file" ? { bytes: entry.bytes, path: entry.path, sha256: entry.sha256, type: entry.type } : { path: entry.path, target: entry.target, targetBytes: entry.targetBytes, targetSha256: entry.targetSha256, type: entry.type })),
    entryCount: entries.length,
    fileCount: entries.filter((entry) => entry.type === "file").length,
    sha256: aggregate.digest("hex"),
    symlinkCount: entries.filter((entry) => entry.type === "symlink").length,
    symlinkTargetBytes: entries.reduce((total, entry) => total + (entry.type === "symlink" ? entry.targetBytes : 0), 0),
    totalBytes: entries.reduce((total, entry) => total + (entry.type === "file" ? entry.bytes : 0), 0),
  };
}

export function createDependencyLockAttestation({ content, path }) {
  if (typeof path !== "string" || path.length === 0 || !Buffer.isBuffer(content)) {
    throw new TypeError("dependency lockfile attestation requires a path and Buffer content");
  }
  return { bytes: content.length, path, sha256: sha256(content) };
}

export function createDependencySetAttestation({ benchmarkArtifacts, benchmarkLock, workspaceLock }) {
  for (const [label, attestation] of [
    ["benchmark artifacts", benchmarkArtifacts],
    ["benchmark lockfile", benchmarkLock],
    ["workspace lockfile", workspaceLock],
  ]) {
    if (!/^[a-f0-9]{64}$/.test(attestation?.sha256 ?? "")) throw new TypeError(`dependency set requires valid ${label} provenance`);
  }
  const aggregate = createHash("sha256");
  aggregate.update("workspace-lock\0").update(workspaceLock.path).update("\0").update(workspaceLock.sha256).update("\0");
  aggregate.update("benchmark-lock\0").update(benchmarkLock.path).update("\0").update(benchmarkLock.sha256).update("\0");
  aggregate.update("benchmark-artifacts\0").update(benchmarkArtifacts.sha256).update("\0");
  return {
    benchmarkArtifactsSha256: benchmarkArtifacts.sha256,
    benchmarkLock,
    sha256: aggregate.digest("hex"),
    workspaceLock,
  };
}

async function collectFiles(directory, repositoryRoot, files) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error?.code === "ENOENT") return;
    throw error;
  }
  for (const entry of entries.toSorted((left, right) => left.name.localeCompare(right.name))) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collectFiles(path, repositoryRoot, files);
    else if (entry.isFile()) {
      files.push({ content: await readFile(path), path: relative(repositoryRoot, path).split(sep).join("/") });
    } else {
      throw new Error(`unsupported TeaCSS build artifact type: ${path}`);
    }
  }
}

export async function captureBuildArtifactAttestation(repositoryRoot) {
  const files = [];
  for (const group of PACKAGE_GROUPS) {
    const groupRoot = join(repositoryRoot, group);
    const packages = await readdir(groupRoot, { withFileTypes: true });
    for (const entry of packages.toSorted((left, right) => left.name.localeCompare(right.name))) {
      if (entry.isDirectory()) await collectFiles(join(groupRoot, entry.name, "dist"), repositoryRoot, files);
    }
  }
  return createBuildArtifactAttestation(files);
}

async function collectDependencyEntries(directory, dependencyRoot, entries) {
  const children = await readdir(directory, { withFileTypes: true });
  for (const entry of children.toSorted((left, right) => left.name.localeCompare(right.name))) {
    const path = join(directory, entry.name);
    const artifactPath = relative(dependencyRoot, path).split(sep).join("/");
    if (entry.isDirectory()) {
      await collectDependencyEntries(path, dependencyRoot, entries);
    } else if (entry.isFile()) {
      entries.push({ content: await readFile(path), path: artifactPath, type: "file" });
    } else if (entry.isSymbolicLink()) {
      const resolvedTarget = await realpath(path);
      const target = relative(dependencyRoot, resolvedTarget).split(sep).join("/");
      if (!target || target === ".." || target.startsWith("../") || isAbsolute(target)) {
        throw new Error(`benchmark dependency symlink escapes node_modules: ${artifactPath} -> ${resolvedTarget}`);
      }
      const targetStat = await stat(path);
      if (!targetStat.isFile()) throw new Error(`benchmark dependency symlink target is not an ordinary file: ${artifactPath} -> ${target}`);
      entries.push({ path: artifactPath, target, targetContent: await readFile(path), type: "symlink" });
    } else {
      throw new Error(`unsupported benchmark dependency artifact type: ${path}`);
    }
  }
}

export async function captureDependencyArtifactAttestation(dependencyRoot) {
  const resolvedRoot = await realpath(dependencyRoot);
  const entries = [];
  await collectDependencyEntries(resolvedRoot, resolvedRoot, entries);
  return createDependencyArtifactAttestation(entries);
}

export async function captureDependencyLockAttestation(filePath, attestedPath) {
  return createDependencyLockAttestation({ content: await readFile(filePath), path: attestedPath });
}

export function assertBuildArtifactsUnchanged(start, end) {
  if (start.sha256 !== end.sha256 || start.fileCount !== end.fileCount || start.totalBytes !== end.totalBytes) {
    throw new Error(`TeaCSS build artifacts changed during measurement: ${start.sha256} -> ${end.sha256}`);
  }
  return { ...start, unchangedThroughout: true };
}

export function assertDependencyArtifactsUnchanged(start, end) {
  if (start.sha256 !== end.sha256 || start.entryCount !== end.entryCount || start.fileCount !== end.fileCount || start.symlinkCount !== end.symlinkCount || start.totalBytes !== end.totalBytes || start.symlinkTargetBytes !== end.symlinkTargetBytes) {
    throw new Error(`benchmark dependencies changed during measurement: ${start.sha256} -> ${end.sha256}`);
  }
  return { ...start, unchangedThroughout: true };
}

export function assertDependencyLocksUnchanged(start, end) {
  if (start.path !== end.path || start.sha256 !== end.sha256 || start.bytes !== end.bytes) {
    throw new Error(`dependency lockfile changed during measurement: ${start.sha256} -> ${end.sha256}`);
  }
  return { ...start, unchangedThroughout: true };
}
