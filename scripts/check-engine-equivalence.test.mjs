import { describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { missingRust, parseArgs, runEquivalence } from "./check-engine-equivalence.mjs";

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

describe("engine lanes and stats", () => {
  it("compares a default lane with ts and sums each process's stats line", () => {
    const root = workspace();
    try {
      const stats = "[teacss] engine stats: rust=2 ts=0 fallbacks: \n[teacss] engine stats: rust=1 ts=2 fallbacks: rules=1, preflights=1\n";
      const build = (name, engine, workspaceRoot) => {
        const result = fakeBuild({ ts: ".a{}", default: ".a{}" })(name, engine, workspaceRoot);
        return { ...result, stderr: engine === "default" ? stats : "" };
      };
      const report = runEquivalence({ root, examples: ["demo"], engines: ["ts", "default"], outputs: { demo: "dist" }, build });
      expect(report.examples[0]).toEqual(expect.objectContaining({ identical: true, fallback: false }));
      expect(report.examples[0].stats.default).toEqual({ rust: 3, ts: 2, fallbacks: { rules: 1, preflights: 1 } });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("fails when the default lane's css differs from ts", () => {
    const root = workspace();
    try {
      const report = runEquivalence({ root, examples: ["demo"], engines: ["ts", "default"], outputs: { demo: "dist" }, build: fakeBuild({ ts: ".a{color:red}", default: ".a{color:rec}" }) });
      expect(report.examples[0].identical).toBe(false);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("lane options", () => {
  it("rejects a misspelled lane", () => {
    expect(() => parseArgs(["--engines", "ts,rsut"])).toThrow("unknown engine lane rsut");
  });

  it("names a required lane that ran TeaCSS on TypeScript only", () => {
    const report = {
      examples: [
        { name: "demo", stats: { ts: { rust: 0, ts: 2, fallbacks: {} }, default: { rust: 0, ts: 2, fallbacks: {} } } },
        { name: "plain", stats: { ts: { rust: 0, ts: 0, fallbacks: {} }, default: { rust: 0, ts: 0, fallbacks: {} } } },
      ],
    };
    expect(missingRust(report, ["default"])).toEqual(["demo (default)"]);
  });
});
