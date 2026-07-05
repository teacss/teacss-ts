import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ColumnCountDemo } from "./PublishingDemo";

describe("ColumnCountDemo", () => {
  it("organizes examples across automatic counts, generated counts, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ColumnCountDemo />);

    expect(html.includes("Automatic count")).toEqual(true);
    expect(html.includes("Generated counts")).toEqual(true);
    expect(html.includes("Dynamic values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("column-count:auto")).toEqual(true);
    expect(html.includes("column-count:1")).toEqual(true);
    expect(html.includes("column-count:2")).toEqual(true);
    expect(html.includes("column-count:3")).toEqual(true);
    expect(html.includes("column-count:4")).toEqual(true);
    expect(html.includes("column-count:5")).toEqual(true);
    expect(html.includes("column-count:[4]")).toEqual(true);
    expect(html.includes("column-count:$cols")).toEqual(true);
    expect(html.includes("column-count:inherit")).toEqual(true);
    expect(html.includes("column-count:initial")).toEqual(true);
    expect(html.includes("column-count:revert")).toEqual(true);
    expect(html.includes("column-count:revert-layer")).toEqual(true);
    expect(html.includes("column-count:unset")).toEqual(true);
  });
});
