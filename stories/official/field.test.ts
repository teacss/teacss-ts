import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { tone } from "../../packages-integrations/storybooks/src/tone";

test("assigns a semantic placeholder color to native fields and direct shell children", () => {
  expect(tone.input.includes("text-color:$color-muted-foreground@::placeholder")).toEqual(true);
  expect(tone.input.includes("text-color:$color-muted-foreground@[&>:is(input,textarea)]@::placeholder")).toEqual(true);
});

test("keeps input addons from consuming the narrow editable column", () => {
  const source = readFileSync(new URL("./components/field.stories.tsx", import.meta.url), "utf8");
  expect(source.includes("input-affix--block-start@!sm input-affix--inline-start@sm")).toEqual(true);
  expect(source.includes("input-affix--block-end@!sm input-affix--inline-end@sm")).toEqual(true);
  expect(source.includes("input-affix--block-start white-space:normal overflow-wrap:anywhere")).toEqual(true);
  expect(source.includes("input-affix--block-end white-space:normal overflow-wrap:anywhere")).toEqual(true);
});
