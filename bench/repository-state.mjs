import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function runGit(root, args, encoding) {
  const result = spawnSync("git", args, { cwd: root, encoding, maxBuffer: 128 * 1024 * 1024 });
  if (result.status !== 0) {
    const detail = Buffer.isBuffer(result.stderr) ? result.stderr.toString("utf8") : result.stderr;
    throw new Error(`git ${args.join(" ")} failed (${result.status ?? result.signal ?? "unknown"}): ${detail?.trim() ?? "no stderr"}`);
  }
  return result.stdout;
}

export function createRepositoryState({ commit, diff = Buffer.alloc(0), untracked = [] }) {
  if (typeof commit !== "string" || commit.length === 0) throw new TypeError("repository commit is required");
  const hash = createHash("sha256").update(commit).update("\0").update(diff);
  for (const file of untracked.toSorted((left, right) => left.path.localeCompare(right.path))) {
    hash.update("\0").update(file.path).update("\0").update(file.content);
  }
  return {
    commit,
    dirty: diff.length > 0 || untracked.length > 0,
    fingerprint: hash.digest("hex"),
  };
}

export function captureRepositoryState(root) {
  const commit = runGit(root, ["rev-parse", "HEAD"], "utf8").trim();
  const diff = runGit(root, ["diff", "--binary", "--no-ext-diff", "HEAD", "--"]);
  const untrackedPaths = runGit(root, ["ls-files", "--others", "--exclude-standard", "-z"]).toString("utf8").split("\0").filter(Boolean);
  const untracked = untrackedPaths.map((path) => ({ content: readFileSync(resolve(root, path)), path }));
  return createRepositoryState({ commit, diff, untracked });
}

export function assertRepositoryUnchanged(start, end, label) {
  if (start.commit !== end.commit || start.fingerprint !== end.fingerprint) {
    throw new Error(`${label} repository state changed during measurement: ${start.commit}/${start.fingerprint} -> ${end.commit}/${end.fingerprint}`);
  }
  return { ...start, unchangedThroughout: true };
}

export function repositoryEnvironment(state) {
  return {
    gitClean: state.dirty === false,
    gitCommit: state.commit,
    gitDirty: state.dirty,
    gitFingerprint: state.fingerprint,
    gitUnchangedThroughout: state.unchangedThroughout === true,
  };
}
