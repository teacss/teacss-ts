import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SkeletonDemo } from "./SkeletonDemo";

describe("SkeletonDemo", () => {
  it("shows one finished loading-state sample without an implementation panel", () => {
    const html = renderToStaticMarkup(<SkeletonDemo />);

    expect((html.match(/data-skeleton-example=/g) ?? []).length).toEqual(1);
    expect(html.includes('role="status"')).toEqual(true);
    expect(html.includes('aria-busy="true"')).toEqual(true);
    expect(html.includes("data-demo-section-row")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });

  it("uses the real skeleton shortcut for empty, inline, descendant-hidden, and animated states", () => {
    const html = renderToStaticMarkup(<SkeletonDemo />);

    expect((html.match(/data-skeleton-empty=/g) ?? []).length).toEqual(2);
    expect((html.match(/data-inline-skeleton=/g) ?? []).length).toEqual(1);
    expect((html.match(/data-skeleton-children=/g) ?? []).length).toEqual(1);
    expect((html.match(/data-skeleton-animation=/g) ?? []).length).toEqual(1);
    expect(html.includes('class="skeleton w:[42%]"')).toEqual(true);
    expect(html.includes('class="skeleton w:[72%]"')).toEqual(true);
    expect(html.includes("skeleton w:[48px] h:[48px] radius:full")).toEqual(true);
    expect(html.includes("Northstar team")).toEqual(true);
    expect(html.includes('data-inline-skeleton="" class="skeleton"')).toEqual(true);
    expect(html.includes("animation:skeleton")).toEqual(false);
  });
});
