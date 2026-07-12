import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AccentColorDemo } from "./InteractivityDemo";

describe("AccentColorDemo", () => {
  it("compares distinct accent tokens on real native controls", () => {
    const html = renderToStaticMarkup(<AccentColorDemo />);

    expect(html.includes('data-accent-group="teal-500"')).toEqual(true);
    expect(html.includes('data-accent-group="pink-500"')).toEqual(true);
    expect(html.match(/class="accent-color:teal-500"/g)?.length).toEqual(3);
    expect(html.match(/class="accent-color:pink-500"/g)?.length).toEqual(3);
    expect(html.includes(" style=")).toEqual(false);
  });
});
