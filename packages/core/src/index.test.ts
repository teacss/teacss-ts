import { expect, test } from "bun:test";

import { add } from "./index";

test("add sums two numbers from the core package", () => {
  expect(add(2, 2)).toBe(4);
});