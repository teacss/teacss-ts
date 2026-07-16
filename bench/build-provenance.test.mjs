import { describe, expect, it } from "bun:test";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertBuildArtifactsUnchanged, assertDependencyArtifactsUnchanged, assertDependencyLocksUnchanged, captureDependencyArtifactAttestation, createBuildArtifactAttestation, createDependencyArtifactAttestation, createDependencyLockAttestation, createDependencySetAttestation } from "./build-provenance.mjs";

describe("benchmark build provenance", () => {
  it("hashes every consumed build file deterministically", () => {
    const first = createBuildArtifactAttestation([
      { content: Buffer.from("vite"), path: "packages-integrations/vite/dist/index.js" },
      { content: Buffer.from("core"), path: "packages-engine/core/dist/index.js" },
    ]);
    const reordered = createBuildArtifactAttestation([
      { content: Buffer.from("core"), path: "packages-engine/core/dist/index.js" },
      { content: Buffer.from("vite"), path: "packages-integrations/vite/dist/index.js" },
    ]);

    expect(first).toEqual(reordered);
    expect(first.fileCount).toEqual(2);
    expect(first.totalBytes).toEqual(8);
    expect(first.files.map((file) => file.path)).toEqual(["packages-engine/core/dist/index.js", "packages-integrations/vite/dist/index.js"]);
    expect(first.files.every((file) => /^[a-f0-9]{64}$/.test(file.sha256))).toEqual(true);
  });

  it("rejects missing and changed build artifacts", () => {
    expect(() => createBuildArtifactAttestation([])).toThrow("no TeaCSS build artifacts");
    const before = createBuildArtifactAttestation([{ content: Buffer.from("before"), path: "packages-engine/core/dist/index.js" }]);
    const after = createBuildArtifactAttestation([{ content: Buffer.from("after"), path: "packages-engine/core/dist/index.js" }]);

    expect(() => assertBuildArtifactsUnchanged(before, after)).toThrow("changed during measurement");
    expect(assertBuildArtifactsUnchanged(before, before)).toEqual({ ...before, unchangedThroughout: true });
  });
});

describe("benchmark dependency provenance", () => {
  it("combines the frozen workspace and benchmark locks with installed benchmark artifacts", () => {
    const workspaceLock = createDependencyLockAttestation({ content: Buffer.from("workspace"), path: "bun.lock" });
    const benchmarkLock = createDependencyLockAttestation({ content: Buffer.from("benchmark"), path: "bench/bun.lock" });
    const artifacts = createDependencyArtifactAttestation([{ content: Buffer.from("vite"), path: "vite/index.js", type: "file" }]);
    const first = createDependencySetAttestation({ benchmarkArtifacts: artifacts, benchmarkLock, workspaceLock });
    const repeated = createDependencySetAttestation({ benchmarkArtifacts: artifacts, benchmarkLock, workspaceLock });

    expect(first).toEqual(repeated);
    expect(first.sha256).toMatch(/^[a-f0-9]{64}$/);
    expect(first.workspaceLock).toEqual(workspaceLock);
    expect(first.benchmarkLock).toEqual(benchmarkLock);
    expect(createDependencySetAttestation({ benchmarkArtifacts: artifacts, benchmarkLock: createDependencyLockAttestation({ content: Buffer.from("changed"), path: "bench/bun.lock" }), workspaceLock }).sha256 === first.sha256).toEqual(false);
  });

  it("hashes ordinary files and symlink targets deterministically", () => {
    const first = createDependencyArtifactAttestation([
      { content: Buffer.from("package"), path: "pkg/index.js", type: "file" },
      { path: ".bin/pkg", target: "pkg/index.js", targetContent: Buffer.from("package"), type: "symlink" },
    ]);
    const reordered = createDependencyArtifactAttestation([
      { path: ".bin/pkg", target: "pkg/index.js", targetContent: Buffer.from("package"), type: "symlink" },
      { content: Buffer.from("package"), path: "pkg/index.js", type: "file" },
    ]);

    expect(first).toEqual(reordered);
    expect(first.entryCount).toEqual(2);
    expect(first.fileCount).toEqual(1);
    expect(first.symlinkCount).toEqual(1);
    expect(first.totalBytes).toEqual(7);
    expect(first.symlinkTargetBytes).toEqual(7);
    expect(first.entries).toEqual([
      { path: ".bin/pkg", target: "pkg/index.js", targetBytes: 7, targetSha256: first.entries[0].targetSha256, type: "symlink" },
      { bytes: 7, path: "pkg/index.js", sha256: first.entries[1].sha256, type: "file" },
    ]);
    expect(/^[a-f0-9]{64}$/.test(first.entries[0].targetSha256)).toEqual(true);
    expect(/^[a-f0-9]{64}$/.test(first.entries[1].sha256)).toEqual(true);
    expect(/^[a-f0-9]{64}$/.test(first.sha256)).toEqual(true);
  });

  it("captures the installed dependency tree without dereferencing symlink paths", async () => {
    const root = await mkdtemp(join(tmpdir(), "teacss-dependency-provenance-"));
    try {
      await mkdir(join(root, ".bin"));
      await mkdir(join(root, "pkg"));
      await writeFile(join(root, "pkg", "cli.js"), "cli");
      await symlink("../pkg/cli.js", join(root, ".bin", "pkg"));

      const attestation = await captureDependencyArtifactAttestation(root);

      expect(attestation.entryCount).toEqual(2);
      expect(attestation.entries.map((entry) => entry.path)).toEqual([".bin/pkg", "pkg/cli.js"]);
      expect(attestation.entries[0]).toEqual({
        path: ".bin/pkg",
        target: "pkg/cli.js",
        targetBytes: 3,
        targetSha256: attestation.entries[0].targetSha256,
        type: "symlink",
      });
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it("rejects missing, changed, and duplicate dependency artifacts", () => {
    expect(() => createDependencyArtifactAttestation([])).toThrow("no benchmark dependency artifacts");
    expect(() =>
      createDependencyArtifactAttestation([
        { content: Buffer.from("one"), path: "pkg/index.js", type: "file" },
        { content: Buffer.from("two"), path: "pkg/index.js", type: "file" },
      ]),
    ).toThrow("duplicate benchmark dependency artifact");
    const before = createDependencyArtifactAttestation([{ content: Buffer.from("before"), path: "pkg/index.js", type: "file" }]);
    const after = createDependencyArtifactAttestation([{ content: Buffer.from("after"), path: "pkg/index.js", type: "file" }]);

    expect(() => assertDependencyArtifactsUnchanged(before, after)).toThrow("dependencies changed during measurement");
    expect(assertDependencyArtifactsUnchanged(before, before)).toEqual({ ...before, unchangedThroughout: true });

    const lockBefore = createDependencyLockAttestation({ content: Buffer.from("before"), path: "bun.lock" });
    const lockAfter = createDependencyLockAttestation({ content: Buffer.from("after"), path: "bun.lock" });
    expect(() => assertDependencyLocksUnchanged(lockBefore, lockAfter)).toThrow("lockfile changed");
    expect(assertDependencyLocksUnchanged(lockBefore, lockBefore)).toEqual({ ...lockBefore, unchangedThroughout: true });
  });
});
