import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { TransitionBehaviorDemo, TransitionDelayDemo, TransitionDemo, TransitionDurationDemo, TransitionPropertyDemo, TransitionTimingFunctionDemo, ViewTransitionClassDemo, ViewTransitionGroupDemo, ViewTransitionScopeDemo } from "./TransitionsDemo";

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

describe("basic Transition demos", () => {
  it("uses keyboard-operable TeaCSS controls without inline presentation", () => {
    const html = [<TransitionDemo key="transition" />, <TransitionPropertyDemo key="property" />, <TransitionTimingFunctionDemo key="timing" />, <TransitionDurationDemo key="duration" />, <TransitionDelayDemo key="delay" />].map((demo) => renderToStaticMarkup(demo)).join("");

    expect(html.match(/data-transition-sample=""/g)?.length).toEqual(24);
    expect(html.match(/<button(?=[^>]*data-transition-sample="")(?=[^>]*type="button")[^>]*>/g)?.length).toEqual(24);
    expect(html.includes("@focus-visible")).toEqual(true);
    expect(html.includes("transition-duration:0@motion-reduce")).toEqual(true);
    expect(html.includes("style=")).toEqual(false);
  });
});

describe("View Transition demos", () => {
  it("drives scope changes with real controls and labels the browser-gated boundary", () => {
    const html = renderToStaticMarkup(<ViewTransitionScopeDemo />);

    expect(html.match(/data-view-transition-trigger=""/g)?.length).toEqual(2);
    expect(html.match(/<button(?=[^>]*data-view-transition-trigger="")(?=[^>]*type="button")[^>]*>/g)?.length).toEqual(2);
    expect(html.includes("view-transition-scope:none")).toEqual(true);
    expect(html.includes("view-transition-scope:all")).toEqual(true);
    expect(html.includes("document.startViewTransition()")).toEqual(true);
    expect(html.includes("element.startViewTransition()")).toEqual(true);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
  });

  it("gives every transition class a capture name before presenting it as a styling hook", () => {
    const html = renderToStaticMarkup(<ViewTransitionClassDemo />);

    expect(html.match(/data-view-transition-trigger=""/g)?.length).toEqual(3);
    expect(html.match(/data-view-transition-capture="class"/g)?.length).toEqual(3);
    expect(html.includes("view-transition-class:none view-transition-name:class-none-card")).toEqual(true);
    expect(html.includes("view-transition-class:card view-transition-name:class-card")).toEqual(true);
    expect(html.includes("view-transition-class:[card_featured] view-transition-name:class-featured-card")).toEqual(true);
    expect(html.includes("view-transition-name creates the capture")).toEqual(true);
  });

  it("models nested groups with independently named parents and children", () => {
    const html = renderToStaticMarkup(<ViewTransitionGroupDemo />);

    expect(html.match(/data-view-transition-trigger=""/g)?.length).toEqual(3);
    expect(html.match(/data-view-transition-parent=""/g)?.length).toEqual(3);
    expect(html.match(/data-view-transition-child=""/g)?.length).toEqual(3);
    expect(html.includes("view-transition-name:group-normal-parent view-transition-group:normal")).toEqual(true);
    expect(html.includes("view-transition-name:group-contain-parent view-transition-group:contain")).toEqual(true);
    expect(html.includes("view-transition-name:gallery")).toEqual(true);
    expect(html.includes("view-transition-name:gallery-card view-transition-group:gallery")).toEqual(true);
  });
});
