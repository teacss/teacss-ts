import { expect, it } from "bun:test";
import { extractorSplit } from "../src/extractors/split";

const tokens = (code: string, id: string) => extractorSplit.extract!({ code, id } as never) as string[];

it("keeps a quoted space inside the brackets of a host string array element", () => {
  for (const [code, id, whole] of [
    [`const a = ['p:4@_li[title="x y"]', 'm:2']`, "a.ts", 'p:4@_li[title="x y"]'],
    [`<div class:list={["content:['a b']", "p:4"]} />`, "a.astro", "content:['a b']"],
    [`className={cn(["content:['a b']", "p:4"])}`, "a.tsx", "content:['a b']"],
    [`const cls = [ "content:['a b']" ]`, "a.ts", "content:['a b']"],
  ]) {
    const result = tokens(code, id);
    expect(result).toContain(whole);
    expect(result).not.toContain("b']");
    expect(result).not.toContain('y"');
  }
});

it("lets a group in a markup class attribute span lines", () => {
  for (const [code, id] of [
    ['<div class="{p:4\n  m:2}@md w:4"></div>', "a.html"],
    ['<div class="{p:4\n  m:2}@md w:4"></div>', "a.vue"],
    ['<div class="{p:4\n  m:2}@md w:4"></div>', "a.svelte"],
    ['<div class="{p:4\n  m:2}@md w:4"></div>', "a.astro"],
    ['const view = <div className="{p:4\r\n  m:2}@md w:4" />;', "a.tsx"],
  ]) {
    const result = tokens(code, id);
    expect(result).toEqual(expect.arrayContaining(["p:4@md", "m:2@md", "w:4"]));
    expect(result).not.toContain("p:4");
    expect(result).not.toContain("m:2");
  }
});

it("still ends a JavaScript class string at a line break", () => {
  expect(tokens('const c = "{p:4\nm:2}@md";', "a.ts")).not.toContain("p:4@md");
});
