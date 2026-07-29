import { describe, expect, it } from "bun:test";
import { LAYER_PROPERTIES, symbols } from "@teacss/core";
import { defineProperty } from "./css-custom-property";

function assertTypeContracts() {
  // @ts-expect-error Registered CSS properties must be custom properties.
  defineProperty("color");

  // @ts-expect-error CSS property initial values must be serializable CSS scalars.
  defineProperty("--tea-invalid", { initialValue: {} });
}
void assertTypeContracts;

describe("defineProperty", () => {
  it("registers an @property with defaults", () => {
    const value = defineProperty("--tea-x") as any;
    expect(value[symbols.shortcutsNoMerge]).toEqual(true);
    expect(value[symbols.noMerge]).toEqual(true);
    expect(value.syntax).toEqual('"*"');
    expect(value.inherits).toEqual("false");
    expect("initial-value" in value).toEqual(false);

    const variants = value[symbols.variants]();
    expect(variants[0].layer).toEqual(LAYER_PROPERTIES);
    expect(variants[0].selector()).toEqual("@property --tea-x");
  });

  it("applies syntax, inherits, and initialValue options", () => {
    const value = defineProperty("--tea-y", { syntax: "<length>", inherits: true, initialValue: "0px" }) as any;
    expect(value.syntax).toEqual('"<length>"');
    expect(value.inherits).toEqual("true");
    expect(value["initial-value"]).toEqual("0px");
  });
});
