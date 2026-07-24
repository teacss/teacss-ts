import { describe, expect, it } from "bun:test";
import { LAYER_PROPERTIES, symbols } from "@teacss/core";
import { createValueHandler, defineProperty, h as standardHandler } from "@teacss/rule-helpers";

function assertTypeContracts() {
  const bracketResult: string | undefined = standardHandler.bracket("[10px]");
  const numberResult: number | undefined = standardHandler.number("3");
  const combinedResult: string | number | undefined = standardHandler.bracket.number("3");
  void [bracketResult, numberResult, combinedResult];

  // @ts-expect-error Value-handler chain metadata is readonly.
  standardHandler.number.__options.sequence.push("px");

  // @ts-expect-error Registered CSS properties must be custom properties.
  defineProperty("color");

  // @ts-expect-error CSS property initial values must be serializable CSS scalars.
  defineProperty("--tea-invalid", { initialValue: {} });
}
void assertTypeContracts;

describe("createValueHandler", () => {
  const h = createValueHandler({
    px: (s: string) => (s.endsWith("px") ? s : undefined),
    rem: (s: string) => (s.endsWith("rem") ? s : undefined),
    bracket: (s: string) => (s.startsWith("[") && s.endsWith("]") ? s.slice(1, -1) : undefined),
  });

  it("tries handlers in the chained order and returns the first non-null", () => {
    expect(h.px.rem("4px")).toEqual("4px");
    expect(h.px.rem("4rem")).toEqual("4rem");
    expect(h.bracket.px("[10px]")).toEqual("10px");
  });

  it("returns undefined when no handler in the chain matches", () => {
    expect(h.px.rem("4em")).toEqual(undefined);
  });

  it("honors the order of the chain (first listed wins)", () => {
    // both could match a bracket, but `bracket` is tried before `px`
    expect(h.bracket.px("[2px]")).toEqual("2px");
  });

  it("passes the theme argument through to handlers", () => {
    const t = createValueHandler<"theme", { gap: string }>({
      theme: (s, theme) => (s === "gap" ? theme?.gap : undefined),
    });
    expect(t.theme("gap", { gap: "8px" })).toEqual("8px");
  });

  it("does not let an unfinished chain affect the next invocation", () => {
    void h.px;
    expect(h.rem("4px")).toEqual(undefined);
  });

  it("keeps saved chains independently callable", () => {
    const length = h.px.rem;

    expect(length("4px")).toEqual("4px");
    expect(length("4rem")).toEqual("4rem");
  });

  it("keeps exposed chain metadata immutable", () => {
    const rem = h.rem;

    expect(rem.__options.sequence).toEqual(["rem"]);
    expect(() => (rem.__options.sequence as string[]).push("px")).toThrow();
    expect(rem("4px")).toEqual(undefined);
    expect(rem("4rem")).toEqual("4rem");
  });

  it("rejects the reserved metadata name before building a chain", () => {
    expect(() =>
      createValueHandler({
        __options: (value: string) => value,
      }),
    ).toThrow("reserved");
  });
});

describe("standard value handler", () => {
  it("keeps numeric handler results in its callable contract", () => {
    const numberHandler = standardHandler.number;
    const numericResult: ReturnType<typeof numberHandler> = 3;

    expect(numberHandler("3")).toEqual(3);
    expect(numericResult).toEqual(3);
  });
});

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
