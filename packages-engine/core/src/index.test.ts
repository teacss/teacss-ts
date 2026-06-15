import { expect, test } from "bun:test";

export const add = (a: number, b: number): number => a + b;

test("add sums two numbers from the core package", () => {
  expect(add(2, 2)).toBe(4);
});
