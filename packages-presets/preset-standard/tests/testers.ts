import { it } from "bun:test";
import { presetStandard } from "../src/index";
import { createTester, type RuleTesterMergeInput } from "./tester";

// No top-level await here: under `bun test --parallel`, an imported helper
// module's TLA is not settled before test callbacks run, so every consumer
// awaits this promise instead.
export const testerPromise = createTester(presetStandard, {
  generate: { minify: true },
});

export function assertRule(input: string | string[], expected: string) {
  it(`${input}`, async () => {
    await (await testerPromise).assertRule(input, expected);
  });
}

export function assertImports(input: string, expected: string) {
  it(`${input}`, async () => {
    await (await testerPromise).assertImports(input, expected);
  });
}

export function assertProperties(input: string, expected: string) {
  it(`${input}`, async () => {
    await (await testerPromise).assertProperties(input, expected);
  });
}

export function assertPreflights(input: string, expected: string) {
  it(`${input}`, async () => {
    await (await testerPromise).assertPreflights(input, expected, { generate: { preflights: true } });
  });
}

export function assertShortcut(input: string, expected: string) {
  it(`${input}`, async () => {
    await (await testerPromise).assertShortcut(input, expected);
  });
}

export function assertPrimitives(input: string, expected: string) {
  it(`${input}`, async () => {
    await (await testerPromise).assertPrimitives(input, expected);
  });
}

export function assertUtilities(input: string, expected: string) {
  it(`${input}`, async () => {
    await (await testerPromise).assertUtilities(input, expected);
  });
}

export function assertReset(input: string | string[], expected: string) {
  it(`${input}`, async () => {
    await (await testerPromise).assertLayer(input, "resets", expected);
  });
}

export function assertMatched(input: string, expected: string[]) {
  it(`${input}`, async () => {
    await (await testerPromise).assertMatched(input, expected);
  });
}

export function assertMerge(input: RuleTesterMergeInput, expected: string) {
  it(Array.isArray(input) ? input.join(", ") : `${input}`, async () => {
    (await testerPromise).assertMerge(input, expected);
  });
}
