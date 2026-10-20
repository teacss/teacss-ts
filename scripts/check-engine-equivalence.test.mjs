import { describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runEquivalence } from "./check-engine-equivalence.mjs";

// Writes the given CSS per engine to examples/<name>/dist/ and returns the given output.
function fakeBuild(cssByEngine, stderrByEngine = {}) {
  return (name, engine, root) => {
    const dist = join(root, "examples", name, "dist");
    mkdirSync(dist, { recursive: true });
    writeFileSync(join(dist, "index.css"), cssByEngine[engine]);
    return { status: 0, stdout: "", stderr: stderrByEngine[engine] ?? "" };
  };
}

function workspace() {
  const root = mkdtempSync(join(tmpdir(), "teacss-equivalence-"));
  mkdirSync(join(root, "examples", "demo"), { recursive: true });
  return root;
}

describe("check-engine-equivalence", () => {
  it("passes when both engines emit identical css", () => {
    const root = workspace();
    try {
      const report = runEquivalence({ root, examples: ["demo"], outputs: { demo: "dist" }, build: fakeBuild({ ts: ".a{color:red}", rust: ".a{color:red}" }) });
      expect(report.examples).toEqual([expect.objectContaining({ name: "demo", cssFiles: 1, identical: true, fallback: false })]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("fails and lists the file when one byte differs", () => {
    const root = workspace();
    try {
      const report = runEquivalence({ root, examples: ["demo"], outputs: { demo: "dist" }, build: fakeBuild({ ts: ".a{color:red}", rust: ".a{color:rec}" }) });
      expect(report.examples[0].identical).toBe(false);
      expect(report.examples[0].cssFiles).toBe(1);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("flags a Rust-side fallback line even when css is identical", () => {
    const root = workspace();
    try {
      const stderr = "[warn] [teacss] engine: falling back to the TypeScript engine (rules at rules)\n";
      const report = runEquivalence({ root, examples: ["demo"], outputs: { demo: "dist" }, build: fakeBuild({ ts: ".a{}", rust: ".a{}" }, { rust: stderr }) });
      expect(report.examples[0]).toEqual(expect.objectContaining({ identical: true, fallback: true }));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
