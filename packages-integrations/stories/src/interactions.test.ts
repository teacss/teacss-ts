import { expect, test } from "bun:test";
import { blockActivation } from "./interactions";

test("blockActivation prevents a consumer-owned ARIA-disabled action", () => {
  let prevented = false;

  blockActivation({
    preventDefault() {
      prevented = true;
    },
  });

  expect(prevented).toBe(true);
});
