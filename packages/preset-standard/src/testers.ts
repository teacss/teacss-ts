import { it } from "bun:test";
import { createTester } from "@teacss/rule-testers";
import { presetStandard } from "./index";

export const tester = await createTester(presetStandard, {
  generate: { minify: true },
});

export function assertRule(input: string, expected: string) {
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

export function assertRecipe(input: string, expected: string) {
  it(`${input}`, async () => {
    await tester.assertRecipe(input, expected);
  });
}

export function assertShortcut(input: string, expected: string) {
  it(`${input}`, async () => {
    await tester.assertShortcut(input, expected);
  });
}

export function assertDynamic(input: string, expected: string) {
  it(`${input}`, async () => {
    await tester.assertDynamic(input, expected);
  });
}

export function assertDefault(input: string, expected: string) {
  it(`${input}`, async () => {
    await tester.assertDefault(input, expected);
  });
}

export function assertMatched(input: string, expected: string[]) {
  it(`${input}`, async () => {
    await tester.assertMatched(input, expected);
  });
}
