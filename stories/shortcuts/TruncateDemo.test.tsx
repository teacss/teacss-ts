import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { TruncateDemo } from "./TruncateDemo";

describe("TruncateDemo", () => {
  it("shows one finished sample using the real truncate shortcut", () => {
    const html = renderToStaticMarkup(<TruncateDemo />);

    expect((html.match(/data-truncate-shortcut=/g) ?? []).length).toEqual(1);
    expect(html.includes('data-truncate-shortcut="truncate"')).toEqual(true);
    expect(html.includes("truncate w:full max-w:[260px]")).toEqual(true);
    expect(html.includes("data-demo-section-row")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });
});
