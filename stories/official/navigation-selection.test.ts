import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderDemo } from "@teacss/storybooks/testing";
import { shortcuts } from "../../packages-presets/preset-official/src/index";
import { Pagination } from "./components/pagination.stories";

const recipe = (name: string) => JSON.stringify(shortcuts.find(([key]) => key === name)?.[1] ?? []);

test("join selections take the button's pressed fill, Highlight in forced colors", () => {
  const source = readFileSync(new URL("./components/join.stories.tsx", import.meta.url), "utf8");
  // teacss-rs#910: the btn recipe carries the pressed state; the markup adds no underline.
  expect(recipe("btn")).toContain("bg-color:Highlight@forced-colors@aria-pressed");
  expect(source.includes("decoration-line:underline@aria-pressed")).toEqual(false);
  expect(source.includes("aria-pressed={selected === option}")).toEqual(true);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});

test("pagination marks the current page with a fill, Highlight in forced colors", () => {
  const html = renderDemo(Pagination.Component);
  const current = html.match(/<a aria-current="page"[^>]*>1<\/a>/)?.[0];
  const ordinary = html.match(/<a[^>]*>2<\/a>/)?.[0];

  // teacss-rs#868: the recipe carries the current page; the markup adds nothing.
  expect(current).toContain('class="pagination-link"');
  expect(recipe("pagination-link")).toContain("bg-color:primary-200@aria-[current=page]");
  expect(recipe("pagination-link")).toContain("bg-color:Highlight@forced-colors@aria-[current=page]");
  expect(recipe("pagination-link")).not.toContain("decoration-line:underline@aria-[current=page]");
  expect(ordinary).toContain("bg-color:transparent");
  expect(ordinary).not.toContain("aria-current");
  expect(html).not.toContain("forced-color-adjust:none");
});

test("filter selections are fill only, with a Highlight edge in forced colors", () => {
  const source = readFileSync(new URL("./components/filter.stories.tsx", import.meta.url), "utf8");
  expect(recipe("filter")).toContain("bg-color:primary-200@[&>:where(:checked,[aria-pressed=true]):not(.filter-reset)]");
  expect(recipe("filter")).toContain("border-color:Highlight@forced-colors@[&>:where(:checked,[aria-pressed=true]):not(.filter-reset)]");
  expect(recipe("filter")).not.toContain("decoration-line:underline");
  expect(source.includes("bg-color:primary-200@")).toEqual(false);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});

test("toolbar pressed buttons are fill only, Highlight in forced colors", () => {
  const source = readFileSync(new URL("./components/toolbar.stories.tsx", import.meta.url), "utf8");
  expect(recipe("toolbar")).toContain("bg-color:Highlight@forced-colors@[&>[aria-pressed=true]]");
  for (const name of ["toolbar", "toolbar-group"]) expect(recipe(name)).toContain("bg-color:primary-200@[&>[aria-pressed=true]]");
  expect(source.includes("@aria-pressed")).toEqual(false);
  expect(source.includes("forced-color-adjust:none")).toEqual(false);
});
