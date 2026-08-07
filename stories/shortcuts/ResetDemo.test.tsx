import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ResetDemo } from "./ResetDemo";

describe("ResetDemo", () => {
  it("presents the eight bare-name profiles over the shared preflight", () => {
    const html = renderToStaticMarkup(<ResetDemo />);

    expect(html.includes('class="reset-heading" data-reset-profile="heading" role="presentation"')).toEqual(true);
    expect(html.includes('class="reset-button"')).toEqual(true);
    expect(html.includes('class="reset-input"')).toEqual(true);
    expect(html.includes("reset-checkbox ")).toEqual(true);
    expect(html.includes("reset-radio ")).toEqual(true);
    expect(html.includes('data-reset-profile="checkbox"')).toEqual(true);
    expect(html.includes('data-reset-profile="radio"')).toEqual(true);
    expect(html.includes('class="reset-select"')).toEqual(true);
    expect(html.includes('class="reset-textarea"')).toEqual(true);
    expect(html.includes("reset-list ")).toEqual(true);
    expect(html.includes('data-reset-profile="list"')).toEqual(true);
  });

  it("shows the retired deltas as plain token combinations, never as reset profiles", () => {
    const html = renderToStaticMarkup(<ResetDemo />);

    expect(html.includes('class="text-color:inherit decoration-line:none"')).toEqual(true);
    expect(html.includes('class="d:block text-align:unset"')).toEqual(true);
    expect(html.includes("reset:")).toEqual(false);
    // Whole-token match: `reset-li` is a prefix of the surviving `reset-list`.
    for (const retired of ["reset-a", "reset-li", "reset-ol", "reset-ul", "reset-menu", "reset-h1", "reset-h2", "reset-h6", "reset-input-text"]) {
      expect(new RegExp(`\\b${retired}\\b`).test(html)).toEqual(false);
    }
  });

  it("keeps the preflight relationship and the bare-name rationale in prose", () => {
    const html = renderToStaticMarkup(<ResetDemo />);

    expect(html.includes("reset preflight automatically establishes shared box sizing, zero margin, zero padding, a zero-width solid border, and the document-root and shadow-host baseline")).toEqual(true);
    expect(html.includes("With preflights disabled, only the element-specific declarations are emitted")).toEqual(true);
    expect(html.includes("bare class names, not property:value utilities")).toEqual(true);
    expect(html.includes("text-like inputs")).toEqual(true);
    expect(html.includes("CSS all property")).toEqual(false);
  });

  it("keeps the hostile baseline that proves each profile actually overrides browser defaults", () => {
    const html = renderToStaticMarkup(<ResetDemo />);

    expect(html.includes("font: bold 2rem serif")).toEqual(true);
    expect(html.includes("appearance: auto")).toEqual(true);
    expect(html.includes("list-style: disc outside")).toEqual(true);
    expect(html.includes("display: list-item")).toEqual(true);
  });
});
