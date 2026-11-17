import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

test("uses supported decoration utilities for the formatting preview", () => {
  const source = readFileSync(new URL("./components/toolbar.stories.tsx", import.meta.url), "utf8");
  expect(source.includes('underline ? "decoration-line:underline" : "decoration-line:none"')).toEqual(true);
  expect(source.includes("text-decoration-line:")).toEqual(false);
});

test("keeps narrow toolbar examples readable without changing horizontal scrolling", () => {
  const source = readFileSync(new URL("./components/toolbar.stories.tsx", import.meta.url), "utf8");
  expect(source.includes("p-x:1@max-sm")).toEqual(true);
  expect(source.includes('vertical ? "toolbar--vertical toolbar--wrap" : ""')).toEqual(true);
  expect(source.includes('onFocusCapture={(event) => event.target.scrollIntoView({ block: "nearest", inline: "nearest" })}')).toEqual(true);
});
