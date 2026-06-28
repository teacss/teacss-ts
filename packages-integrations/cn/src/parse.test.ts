import { describe, expect, it } from "bun:test";
import { expandGroups as coreExpandGroups, parseClassToken } from "@teacss/core";
import { expandGroups, parseToken } from "./parse";

// cn inlines core's pure parse/expand for zero-dep; these lock them to core.

const TOKENS = ["p:4", "flex", "sr-only", "bg-color:red-500@hover", "p:4!", "p:4!@hover", 'content:[""]@>li::after', "w:calc(100%-1rem)", "bg-color:red@.is-dragging@md", "m:[1rem_2rem]", "hidden@max-sm"];

describe("parseToken matches @teacss/core parseClassToken", () => {
  for (const raw of TOKENS) {
    it(raw, () => {
      const mine = parseToken(raw);
      const core = parseClassToken(raw);
      expect(mine.prefix).toBe(core.property ?? core.body);
      expect(mine.keyword).toBe(core.keyword);
      expect(mine.conditions).toEqual(core.conditions);
      expect(mine.important).toBe(core.important);
    });
  }
});

describe("expandGroups matches @teacss/core", () => {
  for (const raw of ["{p:4;m:2}@hover", "{bg-color:red;text-color:white}", "p:4 flex", "a {x:1;y:2}@md b", "{p:[1rem_2rem]}"]) {
    it(raw, () => expect(expandGroups(raw)).toBe(coreExpandGroups(raw)));
  }
});
