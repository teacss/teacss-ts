import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { KeyframesDemo } from "./AnimationAuthoredDemo";
import { AnimationDelayDemo, AnimationFillModeDemo, AnimationIterationCountDemo } from "./AnimationsDemo";
import { animationSampleReplayKey } from "./animationGuidance";

describe("finite animation replay", () => {
  it("gives every animation-delay comparison one shared accessible replay control", () => {
    const html = renderToStaticMarkup(<AnimationDelayDemo />);

    expect(html.includes('type="button"')).toEqual(true);
    expect(html.includes('aria-label="Replay finite animations"')).toEqual(true);
    expect(html.includes("Finite animations play once")).toEqual(true);
    expect(html.includes("prefers-reduced-motion")).toEqual(true);
    expect(html.includes("flex-basis:full")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.match(/data-animation-replayable=""/g)?.length).toEqual(6);
    expect(html.includes("animation-play:paused@motion-reduce")).toEqual(true);
  });

  it("makes every finite animation-fill-mode comparison replayable", () => {
    const html = renderToStaticMarkup(<AnimationFillModeDemo />);

    expect(html.match(/data-animation-replayable=""/g)?.length).toEqual(4);
    expect(html.includes("Replay finite animations")).toEqual(true);
  });

  it("does not put the infinite iteration example in the replay lifecycle", () => {
    const html = renderToStaticMarkup(<AnimationIterationCountDemo />);

    expect(html.match(/data-animation-replayable=""/g)?.length).toEqual(3);
    expect(html.match(/data-animation-replay-stable=""/g)?.length).toEqual(1);
    expect(animationSampleReplayKey("animation-iteration:infinite", false, 0)).toEqual("animation-iteration:infinite");
    expect(animationSampleReplayKey("animation-iteration:infinite", false, 1)).toEqual("animation-iteration:infinite");
    expect(animationSampleReplayKey("animation-iteration:1", true, 0)).toEqual("animation-iteration:1-0");
    expect(animationSampleReplayKey("animation-iteration:1", true, 1)).toEqual("animation-iteration:1-1");
  });

  it("shares the replay control with finite authored keyframe examples", () => {
    const html = renderToStaticMarkup(<KeyframesDemo />);

    expect(html.includes("Replay finite animations")).toEqual(true);
    expect(html.includes("keyframes:slide-in-up animation-name:slide-in-up animation-duration:700 animation-fill:both animation-play:paused@motion-reduce")).toEqual(true);
    expect(html.includes("keyframes:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite animation-play:paused@motion-reduce")).toEqual(true);
  });
});
