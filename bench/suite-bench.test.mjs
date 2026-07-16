import { describe, expect, it } from "bun:test";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRepositoryState } from "./repository-state.mjs";
import { assertSuiteRepositoryContract, createSuitePlan, defaultSuiteOutputPath, executeSuitePlan } from "./suite-bench.mjs";

describe("aggregate benchmark suite", () => {
  it("runs correctness first and gives every measurement a private JSON output", () => {
    const plan = createSuitePlan({
      artifactsDirectory: "/tmp/teacss-suite-run",
      bunBinary: "/bin/bun",
      nodeBinary: "/bin/node",
      quick: true,
    });

    expect(plan.map((step) => step.id)).toEqual(["install-workspace-dependencies", "install-benchmark-dependencies", "build-local-teacss", "correctness-validation", "direct-legacy", "vite-native-literal", "vite-semantic-direct", "hmr-defaults", "hmr-normalized", "browser"]);
    expect(plan[0]).toEqual({
      args: ["install", "--frozen-lockfile"],
      command: "/bin/bun",
      cwd: plan[0].cwd,
      id: "install-workspace-dependencies",
      stdout: "ignore",
      type: "dependency-install",
    });
    expect(plan[0].cwd.endsWith("/teacss")).toEqual(true);
    expect(plan[1].id).toEqual("install-benchmark-dependencies");
    expect(plan[1].cwd.endsWith("/teacss/bench")).toEqual(true);
    expect(plan[2].args[0].endsWith("/scripts/build.mjs")).toEqual(true);
    expect(plan[2].cwd.endsWith("/teacss")).toEqual(true);
    expect(plan[2].type).toEqual("preparation");
    expect(plan[3]).toEqual({
      args: ["run", "bench:validate"],
      command: "/bin/bun",
      id: "correctness-validation",
      stdout: "capture",
      type: "validation",
    });
    expect(plan[4].stdout).toEqual("capture");
    expect(plan.slice(5).map((step) => step.stdout)).toEqual(["ignore", "ignore", "ignore", "ignore", "ignore"]);
    expect(plan.slice(5).every((step) => step.args.includes("--quick"))).toEqual(true);
    expect(plan.slice(5).map((step) => step.reportId)).toEqual(["viteNativeLiteral", "viteSemanticDirect", "hmrDefaults", "hmrNormalized", "browser"]);
    expect(plan.slice(5).map((step) => step.args.at(-1))).toEqual(["/tmp/teacss-suite-run/vite-native-literal.json", "/tmp/teacss-suite-run/vite-semantic-direct.json", "/tmp/teacss-suite-run/hmr-defaults.json", "/tmp/teacss-suite-run/hmr-normalized.json", "/tmp/teacss-suite-run/browser.json"]);
  });

  it("preserves complete child reports and labels direct output as a text diagnostic", async () => {
    const plan = createSuitePlan({
      artifactsDirectory: "/tmp/teacss-suite-run",
      bunBinary: "bun",
      nodeBinary: "node",
      quick: false,
    });
    const calls = [];
    const childReports = {
      browser: { results: { normalized: { samples: { tailwind: [{ total: 1 }], teacss: [{ total: 2 }] } } } },
      hmrDefaults: { mode: "defaults", results: { noop: { samples: { tailwind: [{ totalMs: 1 }], teacss: [{ totalMs: 2 }] } } } },
      hmrNormalized: { mode: "normalized", results: { noop: { samples: { tailwind: [{ totalMs: 3 }], teacss: [{ totalMs: 4 }] } } } },
      viteNativeLiteral: { results: { normalized: { samples: { tailwind: [{ timing: 1 }], teacss: [{ timing: 2 }] } } } },
      viteSemanticDirect: { results: { normalized: { samples: { tailwind: [{ timing: 3 }], teacss: [{ timing: 4 }] } } } },
    };

    const execution = await executeSuitePlan(plan, {
      readReport: async (_path, reportId) => childReports[reportId],
      runCommand: async (step) => {
        calls.push(step.id);
        return { durationMs: calls.length, stdout: step.stdout === "capture" ? `${step.id} output\n` : undefined };
      },
      timestamp: "2026-07-17T00:00:00.000Z",
    });

    expect(calls).toEqual(plan.map((step) => step.id));
    expect(execution).toEqual({
      benchmark: "teacss-tailwind-benchmark-suite",
      diagnostics: {
        directLegacy: {
          format: "text",
          scope: "legacy direct generation diagnostic",
          stdout: "direct-legacy output\n",
        },
      },
      executions: plan.map((step, index) => ({ args: step.args, command: step.command, ...(step.cwd ? { cwd: step.cwd } : {}), durationMs: index + 1, id: step.id })),
      measurements: {
        browser: childReports.browser,
        hmr: {
          defaults: childReports.hmrDefaults,
          normalized: childReports.hmrNormalized,
        },
        vite: {
          nativeLiteral: childReports.viteNativeLiteral,
          semanticDirect: childReports.viteSemanticDirect,
        },
      },
      protocol: {
        correctnessFirst: true,
        quick: false,
      },
      schemaVersion: 1,
      timestamp: "2026-07-17T00:00:00.000Z",
      validation: {
        status: "passed",
        stdout: "correctness-validation output\n",
      },
    });
  });

  it("stops before measurements when correctness validation fails", async () => {
    const plan = createSuitePlan({ artifactsDirectory: "/tmp/teacss-suite-run", bunBinary: "bun", nodeBinary: "node", quick: false });
    const calls = [];

    await expect(
      executeSuitePlan(plan, {
        readReport: async () => ({}),
        runCommand: async (step) => {
          calls.push(step.id);
          if (step.type === "dependency-install" || step.type === "preparation") return { durationMs: 1 };
          throw new Error("validation failed");
        },
      }),
    ).rejects.toThrow("validation failed");
    expect(calls).toEqual(["install-workspace-dependencies", "install-benchmark-dependencies", "build-local-teacss", "correctness-validation"]);
  });

  it("defaults aggregate artifacts to the operating-system temporary directory", () => {
    expect(defaultSuiteOutputPath({ pid: 42, timestamp: new Date("2026-07-17T01:02:03.456Z") })).toEqual(join(tmpdir(), "teacss-benchmark-suite-2026-07-17T01-02-03-456Z-42.json"));
  });

  it("requires every child to use the unchanged aggregate repository state", () => {
    const start = createRepositoryState({ commit: "abc123" });
    const buildSha256 = "a".repeat(64);
    const dependencySha256 = "b".repeat(64);
    const environment = {
      gitClean: true,
      gitCommit: start.commit,
      gitDirty: start.dirty,
      gitFingerprint: start.fingerprint,
      gitUnchangedThroughout: true,
      buildArtifactsSha256: buildSha256,
      dependencyArtifactsSha256: dependencySha256,
    };
    const report = {
      measurements: {
        browser: { environment },
        hmr: { defaults: { environment }, normalized: { environment } },
        vite: { nativeLiteral: { environment }, semanticDirect: { environment } },
      },
      protocol: {
        build: { completedBeforeMeasurements: true, fileCount: 3, sha256: buildSha256, unchangedThroughout: true },
        dependencies: {
          benchmark: {
            artifacts: { entryCount: 20, fileCount: 19, unchangedThroughout: true },
            lockfile: { bytes: 10, path: "bench/bun.lock", sha256: "d".repeat(64), unchangedThroughout: true },
          },
          installedBeforeMeasurements: true,
          sha256: dependencySha256,
          unchangedThroughout: true,
          workspace: { lockfile: { bytes: 10, path: "bun.lockb", sha256: "e".repeat(64), unchangedThroughout: true } },
        },
        quick: false,
      },
    };

    expect(assertSuiteRepositoryContract(report, start, start)).toEqual({
      citable: true,
      clean: true,
      commit: "abc123",
      dirty: false,
      fingerprint: start.fingerprint,
      unchangedThroughout: true,
    });

    report.protocol.quick = true;
    expect(assertSuiteRepositoryContract(report, start, start).citable).toEqual(false);
    report.protocol.quick = false;

    report.protocol.build.completedBeforeMeasurements = false;
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("build provenance");
    report.protocol.build.completedBeforeMeasurements = true;

    report.measurements.browser.environment = { ...environment, dependencyArtifactsSha256: "c".repeat(64) };
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("dependency provenance");
    report.measurements.browser.environment = environment;

    report.measurements.hmr.normalized.environment = { ...environment, gitCommit: "different" };
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("does not match");
  });
});
