import { describe, expect, it } from "bun:test";
import { createValueHandler } from "./value-handler-factory";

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
