// A group after a `prop:value` token reads like a CSS rule (`d:flex {…}` as `tag:pseudo {…}`);
// what follows or fills the block decides that it is a group.
import { expect, it } from "bun:test";
import { extractorSplit } from "../src/extractors/split";

const conditionTokens = (code: string, id: string) => (extractorSplit.extract!({ code, id } as never) as string[]).filter((token) => token.includes(":") && !token.endsWith("="));

it("reads an important group after a declaration as a group", () => {
  for (const [code, id] of [
    ['const button = cva("d:flex {p:4;m:2}!@md");', "a.tsx"],
    ['<div class:list={["d:flex {p:4;m:2}!@md"]} />', "a.astro"],
    ["Use `d:flex {p:4;m:2}!@md`.", "a.md"],
    ["<?php $c = 'd:flex {p:4;m:2}!@md'; ?>", "a.php"],
  ]) {
    expect(conditionTokens(code, id), code).toEqual(["d:flex", "p:4!@md", "m:2!@md"]);
  }
  expect(conditionTokens('const c = "d:flex {p:4;m:2}!";', "a.ts")).toEqual(["d:flex", "p:4!", "m:2!"]);
});

it("keeps the conditions of a nested group in an unsuffixed group", () => {
  expect(conditionTokens('const c = "d:flex {m:2;{w:9}@md}";', "a.ts")).toEqual(["d:flex", "m:2", "w:9@md"]);
  expect(conditionTokens('const c = "d:flex {m:2 {w:9}@md}";', "a.ts")).toEqual(["d:flex", "m:2", "w:9@md"]);
  expect(conditionTokens('const c = "{p:8x} {gap:4;{{w:9}@hover}@md}";', "a.ts")).toEqual(["p:8x", "gap:4", "w:9@hover@md"]);
  expect(conditionTokens('```html\n<div class="{a:1} b:2 {{w:9}@dark}"></div>\n```\n', "a.md")).toEqual(["a:1", "b:2", "w:9@dark"]);
});

it("keeps CSS blocks CSS", () => {
  for (const code of [`const S = styled.div\`\n  a:hover { color: red; }\n  \${Icon} { margin: 0 }\n\`;`, `const S = styled.div\`\n  a:hover { \${mixin}@media x { color: red } }\n\`;`, 'const css = "a:hover {color:red} b:focus {color:blue}";']) {
    expect(
      conditionTokens(code, "a.ts").filter((token) => token.includes("@")),
      code,
    ).toEqual([]);
  }
});
