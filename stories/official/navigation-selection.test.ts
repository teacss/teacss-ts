import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderDemo } from "@teacss/storybooks/testing";
import { shortcuts } from "../../packages-presets/preset-official/src/index";
import { Pagination } from "./components/pagination.stories";

const recipe = (name: string) => JSON.stringify(shortcuts.find(([key]) => key === name)?.[1] ?? []);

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

  // teacss-rs#868: the recipe carries the current page; the markup adds nothing.
  expect(current).toContain('class="pagination-link"');
  expect(recipe("pagination-link")).toContain("bg-color:primary-200@aria-[current=page]");
  expect(recipe("pagination-link")).toContain("decoration-line:underline@aria-[current=page]");
  expect(ordinary).toContain("bg-color:transparent");
  expect(ordinary).not.toContain("aria-current");
  expect(html).not.toContain("forced-color-adjust:none");
});

test("filter selections retain markers on native and button chip labels", () => {
  const source = readFileSync(new URL("./components/filter.stories.tsx", import.meta.url), "utf8");
  expect(recipe("filter")).toContain("decoration-line:underline@[&>:where(:checked,[aria-pressed=true]):not(.filter-reset)]@::after");
  expect(recipe("filter")).toContain("decoration-line:underline@[&>:where(:checked,[aria-pressed=true]):not(.filter-reset)]");
  expect(source.includes("bg-color:primary-200@")).toEqual(false);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});

test("toolbar pressed buttons have a persistent non-color marker", () => {
  const source = readFileSync(new URL("./components/toolbar.stories.tsx", import.meta.url), "utf8");
  for (const name of ["toolbar", "toolbar-group"]) expect(recipe(name)).toContain("decoration-line:underline@[&>[aria-pressed=true]]");
  expect(source.includes("@aria-pressed")).toEqual(false);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});
