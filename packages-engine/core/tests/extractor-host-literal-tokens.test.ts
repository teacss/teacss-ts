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

it("does not read a string array or computed key before a colon as a selector prefix", () => {
  for (const [code, expected] of [
    ['const a = cond?["p:4"]:["m:2"]', ["p:4", "m:2"]],
    ['const a = cond?["p:4"] :["m:2"]', ["p:4", "m:2"]],
    [`const a = cond?["p:4", 'w:4']:"m:2"`, ["p:4", "w:4", "m:2"]],
    ['const a = {["p:4 m:2"]:true}', ["p:4", "m:2"]],
    ["const a = {[`p:4 m:2`]:true}", ["p:4", "m:2"]],
  ] as const) {
    expect(tokens(code, "a.tsx"), code).toEqual(expect.arrayContaining([...expected]));
  }
  expect(tokens('[&]:content:["p:4"]', "a.html")).toEqual(['[&]:content:["p:4"]']);
});

it("makes every group member important after a trailing bang", () => {
  for (const [code, id, expected] of [
    ['<div class="{p:4;m:2}!">', "a.html", ["p:4!", "m:2!"]],
    ['<div class="{p:4;content:[a_b]@md}!@hover">', "a.vue", ["p:4!@hover", "content:[a_b]!@md@hover"]],
    ['<div class="{p:4;content:[a b]@md}!@hover">', "a.html", ["p:4!@hover", "content:[a b]!@md@hover"]],
    ['const a = <p className="{p:4;m:2!}!@hover">x</p>', "a.tsx", ["p:4!@hover", "m:2!@hover"]],
    ["const a = <p> {p:4;m:2}! x</p>", "a.astro", ["p:4!", "m:2!"]],
  ] as const) {
    const result = tokens(code, id);
    expect(result, code).toEqual(expect.arrayContaining([...expected]));
    expect(result, code).not.toContain("p:4");
  }
});
