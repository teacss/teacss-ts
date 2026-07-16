import { describe, expect, it } from "bun:test";
import { assertRepositoryUnchanged, createRepositoryState, repositoryEnvironment } from "./repository-state.mjs";

describe("benchmark repository state", () => {
  it("fingerprints tracked and untracked contents deterministically", () => {
    const first = createRepositoryState({
      commit: "abc123",
      diff: Buffer.from("tracked diff"),
      untracked: [
        { content: Buffer.from("b"), path: "b.txt" },
        { content: Buffer.from("a"), path: "a.txt" },
      ],
    });
    const reordered = createRepositoryState({
      commit: "abc123",
      diff: Buffer.from("tracked diff"),
      untracked: [
        { content: Buffer.from("a"), path: "a.txt" },
        { content: Buffer.from("b"), path: "b.txt" },
      ],
    });

    expect(first).toEqual(reordered);
    expect(first.dirty).toEqual(true);
  });

  it("rejects a state change and separates cleanliness from stability", () => {
    const start = createRepositoryState({ commit: "abc123" });
    const changed = createRepositoryState({ commit: "abc123", diff: Buffer.from("changed") });

    expect(() => assertRepositoryUnchanged(start, changed, "Vite benchmark")).toThrow("changed during measurement");
    expect(repositoryEnvironment(assertRepositoryUnchanged(start, start, "Vite benchmark"))).toEqual({
      gitClean: true,
      gitCommit: "abc123",
      gitDirty: false,
      gitFingerprint: start.fingerprint,
      gitUnchangedThroughout: true,
    });
    expect(repositoryEnvironment(assertRepositoryUnchanged(changed, changed, "Vite benchmark"))).toEqual({
      gitClean: false,
      gitCommit: "abc123",
      gitDirty: true,
      gitFingerprint: changed.fingerprint,
      gitUnchangedThroughout: true,
    });
  });
});
