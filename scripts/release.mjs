#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const USAGE = "usage: bun run release [--dry-run]";

export function createReleaseDispatchArgs(arguments_) {
  if (arguments_.length > 1 || (arguments_.length === 1 && arguments_[0] !== "--dry-run")) {
    throw new Error(USAGE);
  }

  return ["workflow", "run", "release.yml", "--ref", "master", "--field", `dry_run=${arguments_[0] === "--dry-run"}`];
}

export function dispatchRelease(arguments_) {
  const dryRun = arguments_[0] === "--dry-run";
  const result = spawnSync("gh", createReleaseDispatchArgs(arguments_), { stdio: "inherit" });
  if (result.error) {
    if (result.error.code === "ENOENT") throw new Error("GitHub CLI (gh) is required to dispatch the release workflow");
    throw result.error;
  }
  if (result.status !== 0) throw new Error(`GitHub release dispatch failed with exit code ${result.status ?? "unknown"}`);

  console.log(dryRun ? "✓ Dispatched the complete npm release preview from master" : "✓ Dispatched the complete npm release from master; GitHub Actions will publish after every gate passes");
}

const isDirectRun = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isDirectRun) {
  try {
    dispatchRelease(process.argv.slice(2));
  } catch (error) {
    console.error(`✖ ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  }
}
