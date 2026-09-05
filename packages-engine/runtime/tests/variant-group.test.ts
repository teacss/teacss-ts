import { expect, it } from "bun:test";
import { expandVariantGroup, parseVariantGroup } from "@teacss/core";
import MagicString from "magic-string";

it("does not partially expand MagicString when a later group conflicts with an existing edit", () => {
  const source = "p:(1 2) m:(3 4)";
  const code = new MagicString(source);
  code.overwrite(source.indexOf("m:"), source.length, "m:9");
  const before = code.toString();

  expect(() => parseVariantGroup(code)).toThrow("Cannot expand a variant group that overlaps an existing MagicString edit");
  expect(code.toString()).toEqual(before);
});

it("leaves MagicString unchanged when a later group's boundary cannot be sliced", () => {
  const source = "p:(1 2) m:(3 4)";
  const code = new MagicString(source);
  code.overwrite(source.indexOf("m:") - 1, source.length, " m:9");
  const before = code.toString();

  expect(() => expandVariantGroup(code)).toThrow();
  expect(code.toString()).toEqual(before);
});

it("expands independent MagicString groups while preserving edits outside them", () => {
  const source = "before p:(1 2) m:(3 4) after";
  const code = new MagicString(source);
  code.overwrite(0, "before".length, "start");
  code.overwrite(source.indexOf("after"), source.length, "end");

  const parsed = parseVariantGroup(code);

  expect(parsed.hasChanged).toEqual(true);
  expect(parsed.expanded).toEqual("start p:1 p:2 m:3 m:4 end");
  expect(code.toString()).toEqual(parsed.expanded);
});
