import { describe, expect, it } from "bun:test";
import { createReleaseDispatchArgs } from "./release.mjs";

describe("release command", () => {
  it("dispatches the complete npm release from master", () => {
    expect(createReleaseDispatchArgs([])).toEqual(["workflow", "run", "release.yml", "--ref", "master", "--field", "dry_run=false"]);
  });

  it("dispatches the same multi-platform pipeline in preview mode", () => {
    expect(createReleaseDispatchArgs(["--dry-run"])).toEqual(["workflow", "run", "release.yml", "--ref", "master", "--field", "dry_run=true"]);
  });

  it("rejects unknown release arguments", () => {
    expect(() => createReleaseDispatchArgs(["--tag", "next"])).toThrow("usage: bun run release [--dry-run]");
  });
});
