import { describe, expect, it } from "bun:test";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { VariableDemo } from "./VariableDemo";

describe("VariableDemo", () => {
  it("uses real parent variable scopes and child consumers", () => {
    const html = renderStoryNode(<VariableDemo />);

    expect(html.match(/data-variable-scope=""/g)?.length).toEqual(6);
    expect(html.match(/data-variable-consumer=""/g)?.length).toEqual(8);
    expect(html.includes("$brand:$color-primary-900")).toEqual(true);
    expect(html.match(/class="\$brand:\$color-primary-900 [^"]*" data-variable-scope=""/g)).toHaveLength(1);
    expect(html.includes("bg-color:$brand")).toEqual(true);
    expect(html.includes("text-color:$brand")).toEqual(true);
    for (const consumer of ["p:$gap", "m:$gap", "w:$gap"]) expect(html.includes(consumer)).toEqual(true);
    expect(html.includes("border-color:$brand")).toEqual(true);
    expect(html.includes("$gap:8rem $x:$gap")).toEqual(true);
    expect(html.includes("w:$x")).toEqual(true);
  });

  it("uses TeaCSS classes instead of inline presentation", () => {
    const html = renderStoryNode(<VariableDemo />);

    expect(html.includes("style=")).toEqual(false);
  });
});
