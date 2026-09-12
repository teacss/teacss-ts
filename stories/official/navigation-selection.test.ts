import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

test("join selections have a persistent non-color marker", () => {
  const source = readFileSync(new URL("./components/join.stories.tsx", import.meta.url), "utf8");
  expect(source.includes("decoration-line:underline@aria-pressed")).toEqual(true);
  expect(source.includes("aria-pressed={selected === option}")).toEqual(true);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});

test("pagination retains a current-page marker when forced colors erase surfaces", () => {
  const source = readFileSync(new URL("./components/pagination.stories.tsx", import.meta.url), "utf8");
  expect(source.includes("decoration-line:underline@forced-colors")).toEqual(true);
  expect(source.includes(`aria-current="page" className={\`\${LINK} \${CURRENT}\`}`)).toEqual(true);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});

test("filter selections retain markers on native and button chip labels", () => {
  const source = readFileSync(new URL("./components/filter.stories.tsx", import.meta.url), "utf8");
  expect(source.includes("decoration-line:underline@checked@::after")).toEqual(true);
  expect(source.includes("decoration-line:underline@aria-pressed")).toEqual(true);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});

test("toolbar pressed buttons have a persistent non-color marker", () => {
  const source = readFileSync(new URL("./components/toolbar.stories.tsx", import.meta.url), "utf8");
  expect(source.includes("decoration-line:underline@aria-pressed")).toEqual(true);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});
