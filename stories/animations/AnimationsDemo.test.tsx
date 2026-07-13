import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AnimationRangeDemo, AnimationRangeEndDemo, AnimationRangeStartDemo, AnimationTimelineDemo, KeyframesDemo } from "./AnimationAuthoredDemo";
import { AnimationCompositionDemo, AnimationDelayDemo, AnimationDemo, AnimationDirectionDemo, AnimationDurationDemo, AnimationFillModeDemo, AnimationIterationCountDemo, AnimationNameDemo, AnimationPlayStateDemo, AnimationTimingFunctionDemo } from "./AnimationsDemo";
import { animationSampleReplayKey } from "./animationGuidance";

describe("finite animation replay", () => {
  it("gives continuously moving previews one shared pause and resume control", () => {
    const html = renderToStaticMarkup(<AnimationDurationDemo />);

    expect(html.includes('data-animation-motion-control=""')).toEqual(true);
    expect(html.includes('aria-label="Pause all animations"')).toEqual(false);
    expect(html.includes(">Pause animations</button>")).toEqual(true);
    expect(html.includes('aria-pressed="false"')).toEqual(true);
  });

  it("gives every animation-delay comparison one shared accessible replay control", () => {
    const html = renderToStaticMarkup(<AnimationDelayDemo />);

    expect(html.includes('type="button"')).toEqual(true);
    expect(html.includes('aria-label="Replay finite animations"')).toEqual(true);
    expect(html.includes("Finite animations play once")).toEqual(true);
    expect(html.includes("prefers-reduced-motion")).toEqual(true);
    expect(html.includes("flex-basis:full")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.match(/data-animation-replayable=""/g)?.length).toEqual(6);
    expect(html.includes("animation-play:paused!@motion-reduce")).toEqual(true);
  });

  it("describes bare millisecond values and auto duration without calling them theme tokens", () => {
    const durationHtml = renderToStaticMarkup(<AnimationDurationDemo />);
    const delayHtml = renderToStaticMarkup(<AnimationDelayDemo />);

    expect(durationHtml.includes("Bare millisecond values")).toEqual(true);
    expect(delayHtml.includes("Bare millisecond values")).toEqual(true);
    expect(durationHtml.includes("Theme duration tokens")).toEqual(false);
    expect(delayHtml.includes("Theme delay tokens")).toEqual(false);
    expect(durationHtml.includes("On a time-based timeline, auto behaves as 0s; on a scroll- or view-progress timeline, it fills the available attachment range.")).toEqual(true);
  });

  it("makes every finite animation-fill-mode comparison replayable", () => {
    const html = renderToStaticMarkup(<AnimationFillModeDemo />);

    expect(html.match(/data-animation-replayable=""/g)?.length).toEqual(4);
    expect(html.includes("Replay finite animations")).toEqual(true);
    expect(html.match(/opacity:25/g)?.length).toEqual(4);
  });

  it("uses keyframes without local easing for timing comparisons", () => {
    const html = renderToStaticMarkup(<AnimationTimingFunctionDemo />);

    expect(html.includes("animation:bounce")).toEqual(false);
    expect(html.match(/keyframes:slide-in-up/g)?.length).toEqual(11);
    expect(html.match(/data-animation-replayable=""/g)?.length).toEqual(11);
    expect(html.includes("animation-timing:accelerate")).toEqual(true);
    expect(html.includes("animation-timing:decelerate")).toEqual(true);
    expect(html.includes("animation-timing:smooth")).toEqual(true);
    expect(html.includes("animation-timing:tooltip")).toEqual(true);
    expect(html.includes('data-reference-group="theme-tokens"')).toEqual(true);
    expect(html.includes("Uses the accelerating theme curve through --timing-accelerate.")).toEqual(true);
  });

  it("uses longhands for direction and play-state comparisons without global controls overriding fixed play states", () => {
    const directionHtml = renderToStaticMarkup(<AnimationDirectionDemo />);
    const playStateHtml = renderToStaticMarkup(<AnimationPlayStateDemo />);

    expect(directionHtml.match(/keyframes:spin animation-name:spin/g)?.length).toEqual(4);
    expect(directionHtml.includes("animation:spin animation-duration:1000 animation-direction:")).toEqual(false);
    expect(playStateHtml.includes("keyframes:spin animation-name:spin")).toEqual(true);
    expect(playStateHtml.includes('data-animation-replay-controls=""')).toEqual(false);
  });

  it("gives composition samples an underlying transform and a fixed comparison time", () => {
    const html = renderToStaticMarkup(<AnimationCompositionDemo />);

    expect(html.match(/transform:\[scale\(\.75\)\]/g)?.length).toEqual(3);
    expect(html.match(/animation-delay:-500/g)?.length).toEqual(3);
    expect((html.match(/animation-play:paused/g)?.length ?? 0) >= 3).toEqual(true);
    expect(html.includes('data-animation-replay-controls=""')).toEqual(false);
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
    expect(html.includes("keyframes:slide-in-up animation-name:slide-in-up animation-duration:700 animation-fill:both animation-play:paused!@motion-reduce")).toEqual(true);
    expect(html.includes("keyframes:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite animation-play:paused!@motion-reduce")).toEqual(true);
  });

  it("keeps static animation presentation in classes and inline styles limited to runtime CSS variables", () => {
    const generatedHtml =
      renderToStaticMarkup(<AnimationDemo />) +
      renderToStaticMarkup(<AnimationNameDemo />) +
      renderToStaticMarkup(<AnimationDurationDemo />) +
      renderToStaticMarkup(<AnimationDelayDemo />) +
      renderToStaticMarkup(<AnimationDirectionDemo />) +
      renderToStaticMarkup(<AnimationIterationCountDemo />) +
      renderToStaticMarkup(<AnimationPlayStateDemo />) +
      renderToStaticMarkup(<AnimationFillModeDemo />) +
      renderToStaticMarkup(<AnimationTimingFunctionDemo />) +
      renderToStaticMarkup(<AnimationCompositionDemo />);
    const authoredHtml = renderToStaticMarkup(<KeyframesDemo />) + renderToStaticMarkup(<AnimationTimelineDemo />) + renderToStaticMarkup(<AnimationRangeDemo />) + renderToStaticMarkup(<AnimationRangeStartDemo />) + renderToStaticMarkup(<AnimationRangeEndDemo />);

    expect(generatedHtml.includes(" style=")).toEqual(false);
    expect(authoredHtml.includes(" style=")).toEqual(false);
    expect(authoredHtml.includes("width:220px")).toEqual(false);
    expect(authoredHtml.includes("background:linear-gradient")).toEqual(false);
    expect(authoredHtml.match(/data-scroll-animation-target=""/g)?.length).toEqual(29);
    const timelineHtml = renderToStaticMarkup(<AnimationTimelineDemo />);
    expect(timelineHtml.includes("animation-duration:1600 animation-direction:alternate animation-iteration:infinite animation-timeline:auto")).toEqual(true);
    expect(timelineHtml.includes("animation-duration:1600 animation-timeline:none")).toEqual(true);
    expect(timelineHtml.includes("Time advances automatically; scrolling does not drive this target.")).toEqual(true);
    expect(timelineHtml.includes("No timeline advances this target; scrolling does not change it.")).toEqual(true);
    expect(timelineHtml.match(/animation-duration:auto/g)?.length).toEqual(2);
    expect(authoredHtml.includes("animation-duration:auto")).toEqual(true);
    expect(authoredHtml.includes("animation-play:paused!@motion-reduce")).toEqual(true);
  });

  it("uses standard named ranges as bare values", () => {
    const html = renderToStaticMarkup(<AnimationRangeDemo />) + renderToStaticMarkup(<AnimationRangeStartDemo />) + renderToStaticMarkup(<AnimationRangeEndDemo />);

    expect(html.includes("animation-range:cover")).toEqual(true);
    expect(html.includes("animation-range:contain")).toEqual(true);
    expect(html.includes("animation-range:entry-crossing")).toEqual(true);
    expect(html.includes("animation-range:scroll")).toEqual(true);
    expect(html.includes("animation-range-start:scroll")).toEqual(true);
    expect(html.includes("animation-range-end:scroll")).toEqual(true);
    expect(html.includes("animation-range-start:10%")).toEqual(true);
    expect(html.includes("full view-progress range, from the subject first entering the visibility range until it fully exits")).toEqual(true);
    expect(html.includes("fully contained by, or fully covers, the view-progress visibility range")).toEqual(true);
    expect(html.includes("full scroll range of the scroll container underlying the view-progress timeline")).toEqual(true);
  });
});
