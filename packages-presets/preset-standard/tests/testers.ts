import { it } from "bun:test";
import { presetStandard } from "../src/index";
import { createTester, type RuleTesterMergeInput } from "./tester";

export const tester = await createTester(presetStandard, {
  generate: { minify: true },
});

export function assertRule(input: string | string[], expected: string) {
  it(`${input}`, async () => {
    await tester.assertRule(input, expected);
  });
}

export function assertImports(input: string, expected: string) {
  it(`${input}`, async () => {
    await tester.assertImports(input, expected);
  });
}

export function assertProperties(input: string, expected: string) {
  it(`${input}`, async () => {
    await tester.assertProperties(input, expected);
  });
}

export function assertPreflights(input: string, expected: string) {
  it(`${input}`, async () => {
    await tester.assertPreflights(input, expected, { generate: { preflights: true } });
  });
}

export function assertShortcut(input: string, expected: string) {
  it(`${input}`, async () => {
    await tester.assertShortcut(input, expected);
  });
}

export function assertPrimitives(input: string, expected: string) {
  it(`${input}`, async () => {
    await tester.assertPrimitives(input, expected);
  });
}

export function assertUtilities(input: string, expected: string) {
  it(`${input}`, async () => {
    await tester.assertUtilities(input, expected);
  });
}

export function assertReset(input: string | string[], expected: string) {
  it(`${input}`, async () => {
    await tester.assertLayer(input, "resets", expected);
  });
}

export function assertMatched(input: string, expected: string[]) {
  it(`${input}`, async () => {
    await tester.assertMatched(input, expected);
  });
}

export function assertMerge(input: RuleTesterMergeInput, expected: string) {
  it(Array.isArray(input) ? input.join(", ") : `${input}`, () => {
    tester.assertMerge(input, expected);
  });
}
