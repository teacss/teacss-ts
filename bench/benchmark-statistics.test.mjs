import { describe, expect, it } from "bun:test";
import { createRunSchedule, summarizeSamples } from "./benchmark-statistics.mjs";

describe("benchmark statistics", () => {
  it("summarizes raw samples without hiding their spread", () => {
    const summary = summarizeSamples([9, 1, 5, 3, 7]);

    expect(summary.count).toEqual(5);
    expect(summary.min).toEqual(1);
    expect(summary.median).toEqual(5);
    expect(summary.p95).toEqual(9);
    expect(summary.max).toEqual(9);
    expect(summary.spread).toEqual(8);
  });

  it("uses the midpoint median for an even number of samples", () => {
    expect(summarizeSamples([1, 7, 3, 5]).median).toEqual(4);
  });

  it("rejects missing or invalid measurements", () => {
    expect(() => summarizeSamples([])).toThrow();
    expect(() => summarizeSamples([1, Number.NaN])).toThrow();
    expect(() => summarizeSamples([1, -1])).toThrow();
  });

  it("alternates engine order across warmups and measured runs", () => {
    const schedule = createRunSchedule({ measuredRuns: 3, warmupRuns: 2 });

    expect(schedule[0]).toEqual({ index: 0, order: ["teacss", "tailwind"], phase: "warmup" });
    expect(schedule[1]).toEqual({ index: 1, order: ["tailwind", "teacss"], phase: "warmup" });
    expect(schedule[2]).toEqual({ index: 0, order: ["teacss", "tailwind"], phase: "measured" });
    expect(schedule[3]).toEqual({ index: 1, order: ["tailwind", "teacss"], phase: "measured" });
    expect(schedule[4]).toEqual({ index: 2, order: ["teacss", "tailwind"], phase: "measured" });
  });

  it("balances first position across the formal twenty measured runs", () => {
    const measured = createRunSchedule({ measuredRuns: 20, warmupRuns: 2 }).filter((run) => run.phase === "measured");

    expect(measured.filter((run) => run.order[0] === "teacss").length).toEqual(10);
    expect(measured.filter((run) => run.order[0] === "tailwind").length).toEqual(10);
  });
});
