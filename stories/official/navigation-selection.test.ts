import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderDemo } from "@teacss/storybooks/testing";
import { Pagination } from "./components/pagination.stories";

test("join selections have a persistent non-color marker", () => {
  const source = readFileSync(new URL("./components/join.stories.tsx", import.meta.url), "utf8");
  expect(source.includes("decoration-line:underline@aria-pressed")).toEqual(true);
  expect(source.includes("aria-pressed={selected === option}")).toEqual(true);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});

test("pagination retains a current-page marker when forced colors erase surfaces", () => {
  const html = renderDemo(Pagination.Component);
  const current = html.match(/<a aria-current="page"[^>]*>1<\/a>/)?.[0];
  const ordinary = html.match(/<a[^>]*>2<\/a>/)?.[0];

  expect(current).toContain("bg-color:primary-800");
  expect(current).toContain("decoration-line:underline@aria-[current=page]");
  expect(current).not.toContain("bg-color:transparent");
  expect(ordinary).toContain("bg-color:transparent");
  expect(ordinary).not.toContain("aria-current");
  expect(html).not.toContain("forced-color-adjust:none");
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
