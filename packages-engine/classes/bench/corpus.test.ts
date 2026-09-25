import { expect, it } from "bun:test";
import { cn, createRuntime } from "../src/merge";
import { COLD_INPUT_COUNT, coldInput, expectedMerges, scenarios } from "./corpus";

it("preserves the manually reviewed historical merge corpus with caches on and off", () => {
  const uncached = createRuntime({ tupleCache: false, resultCache: false, descriptorCache: false }).cn;
  for (const [input, expected] of expectedMerges) {
    expect(cn(input)).toEqual(expected);
    expect(uncached(input)).toEqual(expected);
  }
});

it("keeps every cold matrix input outside tuple/result cache reuse distance", () => {
  expect(new Set(scenarios.map((scenario) => scenario.id)).size).toEqual(scenarios.length);
  for (const profile of ["normal", "conditions", "composite", "mixed"] as const) {
    const inputs = new Set(Array.from({ length: COLD_INPUT_COUNT }, (_, index) => coldInput(profile, 8, index)));
    expect(inputs.size).toEqual(COLD_INPUT_COUNT);
  }
});

it("uses fresh raw tokens throughout the unique workload", () => {
  const raws = new Set<string>();
  for (let index = 1_000_000; index < 1_000_256; index++) {
    const tokens = coldInput("mixed", 16, index, true).split(" ");
    for (const token of tokens) raws.add(token);
  }
  expect(raws.size).toEqual(256 * 16);
});
