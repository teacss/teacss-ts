import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { VariableDemo } from "./VariableDemo";

describe("VariableDemo", () => {
  it("uses real parent variable scopes and child consumers", () => {
    const html = renderToStaticMarkup(<VariableDemo />);

    expect(html.match(/data-variable-scope=""/g)?.length).toEqual(7);
    expect(html.match(/data-variable-consumer=""/g)?.length).toEqual(10);
    expect(html.includes("$brand:#0f766e")).toEqual(true);
    expect(html.includes("bg-color:$brand")).toEqual(true);
    expect(html.includes("border-color:$brand")).toEqual(true);
    expect(html.includes("$gap:8rem $x:$gap")).toEqual(true);
    expect(html.includes("w:$x")).toEqual(true);
  });

  it("uses TeaCSS classes instead of inline presentation", () => {
    const html = renderToStaticMarkup(<VariableDemo />);

    expect(html.includes("style=")).toEqual(false);
  });
});
