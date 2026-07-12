import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { TransitionBehaviorDemo } from "./TransitionsDemo";

describe("TransitionBehaviorDemo", () => {
  it("keeps the trigger present while the discrete child hides", () => {
    const html = renderToStaticMarkup(<TransitionBehaviorDemo />);

    expect(html.match(/data-transition-trigger=""/g)?.length).toEqual(2);
    expect(html.match(/<button(?=[^>]*data-transition-trigger="")(?=[^>]*type="button")[^>]*>/g)?.length).toEqual(2);
    expect(html.includes("d:none@group-hover")).toEqual(true);
    expect(html.includes("d:none@group-focus-within")).toEqual(true);
    expect(html.includes("d:none@hover")).toEqual(false);
    expect(/<button[^>]*data-transition-trigger=""[^>]*style=/.test(html)).toEqual(false);
  });
});
