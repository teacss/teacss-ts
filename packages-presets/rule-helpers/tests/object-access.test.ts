import { describe, expect, test } from "bun:test";
import { getOwn } from "@teacss/rule-helpers";

describe("getOwn", () => {
  test("returns own keys, including reserved object names", () => {
    const record = { constructor: "configured", value: "own" };

    expect(getOwn(record, "constructor")).toEqual("configured");
    expect(getOwn(record, "value")).toEqual("own");
  });

  test("ignores inherited keys", () => {
    const record = Object.create({ inherited: "prototype" }) as Record<string, string>;

    expect(getOwn(record, "inherited")).toEqual(undefined);
    expect(getOwn(record, "toString")).toEqual(undefined);
  });
});
