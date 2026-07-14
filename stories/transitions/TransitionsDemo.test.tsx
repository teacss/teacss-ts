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
    expect(html.includes("transition-behavior:allow-discrete")).toEqual(true);
  });
});

describe("basic Transition demos", () => {
  it("uses keyboard-operable TeaCSS controls without inline presentation", () => {
    const html = [<TransitionDemo key="transition" />, <TransitionPropertyDemo key="property" />, <TransitionTimingFunctionDemo key="timing" />, <TransitionDurationDemo key="duration" />, <TransitionDelayDemo key="delay" />].map((demo) => renderToStaticMarkup(demo)).join("");

    expect(html.match(/data-transition-sample=""/g)?.length).toEqual(29);
    expect(html.match(/data-transition-comparison=""/g)?.length).toEqual(5);
    expect(html.match(/data-transition-comparison-toggle=""/g)?.length).toEqual(5);
    expect(html.match(/<button(?=[^>]*data-transition-sample="")(?=[^>]*aria-pressed="false")[^>]*>/g)?.length).toEqual(29);
    expect(html.match(/data-transition-active-class=/g)?.length).toEqual(29);
    expect(html.match(/>Toggle comparison<\/button>/g)?.length).toEqual(5);
    expect(html.includes("Reset comparison")).toEqual(false);
    expect(html.includes("@focus-visible")).toEqual(false);
    expect(html.includes("transition-duration:0@motion-reduce")).toEqual(true);
    expect(html.includes("transition-delay:0@motion-reduce")).toEqual(true);
    expect(html.includes("style=")).toEqual(false);
  });

  it("separates named TeaCSS presets from complete CSS shorthand escapes", () => {
    const html = renderToStaticMarkup(<TransitionDemo />);

    expect(html.includes("transition:full applies TeaCSS&#x27;s complete common-property transition preset.")).toEqual(true);
    expect(html.includes("Bracket and variable values represent the complete CSS transition shorthand.")).toEqual(true);
    expect(html.includes('data-token="transition:full"')).toEqual(true);
    expect(html.includes('data-token="transition:[opacity_200ms_ease]"')).toEqual(true);
    expect(html.includes('data-transition-active-class="opacity:50"')).toEqual(true);
    expect(html.includes('data-token="transition"')).toEqual(false);
  });

  it("gives active color states explicit priority over their base color", () => {
    const transitionHtml = renderToStaticMarkup(<TransitionDemo />);
    const propertyHtml = renderToStaticMarkup(<TransitionPropertyDemo />);

    expect(transitionHtml.includes('data-transition-active-class="bg-color:green-600!"')).toEqual(true);
    expect(propertyHtml.includes('data-transition-active-class="bg-color:pink-500!"')).toEqual(true);
  });

  it("describes timing keywords, theme curves, and indirect forms accurately", () => {
    const html = renderToStaticMarkup(<TransitionTimingFunctionDemo />);

    expect(html.includes("Jumps to the end state at the end of the duration.")).toEqual(true);
    expect(html.includes("Uses the accelerating theme curve through --timing-accelerate.")).toEqual(true);
    expect(html.includes("Uses an explicit CSS easing function from bracket syntax.")).toEqual(true);
    expect(html.includes("Reads transition-timing-function from a value-side CSS variable.")).toEqual(true);
    expect(html.includes('data-reference-group="theme-tokens"')).toEqual(true);
    expect(html.includes("transition-timing:accelerate")).toEqual(true);
    expect(html.includes("transition-timing:decelerate")).toEqual(true);
    expect(html.includes("transition-timing:smooth")).toEqual(true);
    expect(html.includes("transition-timing:tooltip")).toEqual(true);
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
    expect(html.match(/aria-expanded="false"/g)?.length).toEqual(2);
    expect(html.match(/aria-controls=/g)?.length).toEqual(2);
    expect(html.includes('aria-pressed="false"')).toEqual(false);
    expect(html.match(/>Toggle panel state<\/button>/g)?.length).toEqual(2);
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
