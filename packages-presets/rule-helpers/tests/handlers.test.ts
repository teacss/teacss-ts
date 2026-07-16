import { describe, expect, it } from "bun:test";
import { LAYER_PROPERTIES, symbols } from "@teacss/core";
import { createValueHandler, defineProperty, globalKeywords } from "@teacss/rule-helpers";

describe("createValueHandler", () => {
  const h = createValueHandler({
    px: (s: string) => (s.endsWith("px") ? s : undefined),
    rem: (s: string) => (s.endsWith("rem") ? s : undefined),
    bracket: (s: string) => (s.startsWith("[") && s.endsWith("]") ? s.slice(1, -1) : undefined),
  });

  it("tries handlers in the chained order and returns the first non-null", () => {
    expect(h.px.rem("4px")).toBe("4px");
    expect(h.px.rem("4rem")).toBe("4rem");
    expect(h.bracket.px("[10px]")).toBe("10px");
  });

  it("returns undefined when no handler in the chain matches", () => {
    expect(h.px.rem("4em")).toBeUndefined();
  });

  it("honors the order of the chain (first listed wins)", () => {
    // both could match a bracket, but `bracket` is tried before `px`
    expect(h.bracket.px("[2px]")).toBe("2px");
  });

  it("passes the theme argument through to handlers", () => {
    const t = createValueHandler<"theme", { gap: string }>({
      theme: (s, theme) => (s === "gap" ? theme?.gap : undefined),
    });
    expect(t.theme("gap", { gap: "8px" })).toBe("8px");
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

  it("does not let exposed metadata change a saved chain", () => {
    const rem = h.rem;
    rem.__options.sequence.push("px");

    expect(rem("4px")).toEqual(undefined);
    expect(rem("4rem")).toEqual("4rem");
  });
});

describe("defineProperty", () => {
  it("registers an @property with defaults", () => {
    const value = defineProperty("--tea-x") as any;
    expect(value[symbols.shortcutsNoMerge]).toBe(true);
    expect(value[symbols.noMerge]).toBe(true);
    expect(value.syntax).toBe('"*"');
    expect(value.inherits).toBe("false");
    expect("initial-value" in value).toBe(false);

    const variants = value[symbols.variants]();
    expect(variants[0].layer).toBe(LAYER_PROPERTIES);
    expect(variants[0].selector()).toBe("@property --tea-x");
  });

  it("applies syntax, inherits, and initialValue options", () => {
    const value = defineProperty("--tea-y", { syntax: "<length>", inherits: true, initialValue: "0px" }) as any;
    expect(value.syntax).toBe('"<length>"');
    expect(value.inherits).toBe("true");
    expect(value["initial-value"]).toBe("0px");
  });
});

describe("globalKeywords", () => {
  it("contains the CSS-wide keywords", () => {
    expect(globalKeywords).toEqual(["inherit", "initial", "revert", "revert-layer", "unset"]);
  });
});
