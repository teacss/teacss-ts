import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

test("composes a narrow single-column alert and a wrapping action", () => {
  const source = readFileSync(new URL("./components/alert.stories.tsx", import.meta.url), "utf8");
  expect(source.includes("grid-columns:1@[&:has(>svg):has(>:is(button,a))]@max-sm")).toEqual(true);
  expect(source.includes("white-space:normal@max-sm h:auto@max-sm")).toEqual(true);
});
