import { describe, expect, it } from "bun:test";
import { runBuildOnce } from "./vite-build-once.mjs";

describe("single-process Vite build measurement", () => {
  it("keeps build timing separate from output analysis", async () => {
    const calls = [];
    const output = { css: { classSelectors: ["p:[1px]"] }, total: { rawBytes: 12 } };
    const result = await runBuildOnce(
      { includeCssSources: true, index: 7, mode: "normalized", outDir: "/tmp/out", root: "/tmp/root", side: "teacss" },
      {
        buildApplication: async (options) => calls.push(["build", options.side]),
        collectMetrics: async (outDir, options) => {
          calls.push(["metrics", outDir, options.includeClassSelectors, options.includeCssSources]);
          return output;
        },
      },
    );

    expect(calls).toEqual([
      ["build", "teacss"],
      ["metrics", "/tmp/out", false, true],
    ]);
    expect(result.output).toEqual(output);
    expect(result.index).toEqual(7);
    expect(result.side).toEqual("teacss");
    expect(result.mode).toEqual("normalized");
    expect(result.timing.wallMs >= 0).toEqual(true);
    expect(result.timing.userCpuMs >= 0).toEqual(true);
    expect(result.memory.maxRssKiB > 0).toEqual(true);
  });

  it("observes preset transforms during the timed build while excluding telemetry setup and teardown", async () => {
    const descriptor = Object.getOwnPropertyDescriptor(Error, "prepareStackTrace");
    const replacement = () => "transformed";

    const result = await runBuildOnce(
      { mode: "normalized", observePresetTransforms: true, outDir: "/tmp/out", root: "/tmp/root", side: "teacss" },
      {
        buildApplication: async () => {
          Error.prepareStackTrace = replacement;
        },
        collectMetrics: async () => ({ byType: { css: {}, js: {} }, css: {}, sha256: "output", total: {} }),
      },
    );

    expect(result.presetTransformTelemetry).toEqual({
      mechanism: "error-prepare-stack-trace-write-observer",
      scope: "timed-vite-build",
      setupAndTeardown: "outside-build-timing",
      transformHookWrites: 1,
    });
    expect(Object.getOwnPropertyDescriptor(Error, "prepareStackTrace")).toEqual(descriptor);
  });
});
