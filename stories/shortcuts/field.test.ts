import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

test("keeps input addons from consuming the narrow editable column", () => {
  const source = readFileSync(new URL("./components/field.stories.tsx", import.meta.url), "utf8");
  expect(source.includes("input-affix--block-start@!sm input-affix--inline-start@sm")).toEqual(true);
  expect(source.includes("input-affix--block-end@!sm input-affix--inline-end@sm")).toEqual(true);
  expect(source.includes("input-affix--block-start white-space:normal overflow-wrap:anywhere")).toEqual(true);
  expect(source.includes("input-affix--block-end white-space:normal overflow-wrap:anywhere")).toEqual(true);
});
