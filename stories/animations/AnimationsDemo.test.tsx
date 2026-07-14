import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { animation } from "../../packages-presets/preset-standard/src/themes/animation";
import { AnimationRangeEndDemo, AnimationRangeStartDemo, AnimationTimelineDemo } from "./AnimationAuthoredDemo";
import { AnimationCompositionDemo, AnimationDelayDemo, AnimationDemo, AnimationDirectionDemo, AnimationDurationDemo, AnimationFillModeDemo, AnimationIterationCountDemo, AnimationNameDemo, AnimationPlayStateDemo, AnimationTimingFunctionDemo } from "./AnimationsDemo";
import { animationThemeSourceTokens } from "./AnimationTheme.source";
import { animationSampleReplayKey } from "./animationGuidance";

describe("finite animation replay", () => {
  it("renders every theme animation as a core example", () => {
    const html = renderToStaticMarkup(<AnimationDemo />);
    const previewCount = html.match(/data-animation-replay(?:able|-stable)=""/g)?.length ?? 0;

    expect(previewCount).toEqual(Object.keys(animation.keyframes).length + 1);
    expect(animationThemeSourceTokens.join(" ")).toEqual(
      Object.keys(animation.keyframes)
        .map((name) => `animation:${name}`)
        .join(" "),
    );
    expect(html.includes('class="animation:spinner ')).toEqual(true);
    expect(html.includes('class="animation:skeleton ')).toEqual(true);
  });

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
    expect(html.match(/animation:slide-in-up animation-name:slide-in-up animation-timing:/g)?.length).toEqual(11);
    expect(html.match(/data-animation-replayable=""/g)?.length).toEqual(11);
    expect(html.includes("animation-timing:accelerate")).toEqual(true);
    expect(html.includes("animation-timing:decelerate")).toEqual(true);
    expect(html.includes("animation-timing:smooth")).toEqual(true);
    expect(html.includes("animation-timing:tooltip")).toEqual(true);
    expect(html.includes('data-reference-group="theme-tokens"')).toEqual(true);
    expect(html.includes("Uses the accelerating theme curve through --timing-accelerate.")).toEqual(true);
  });

  it("loads keyframes through animation while comparing direction and play-state longhands", () => {
    const directionHtml = renderToStaticMarkup(<AnimationDirectionDemo />);
    const playStateHtml = renderToStaticMarkup(<AnimationPlayStateDemo />);

    expect(directionHtml.match(/animation:spin animation-name:spin animation-duration:1000/g)?.length).toEqual(4);
    expect(playStateHtml.includes("animation:spin animation-name:spin animation-duration:1000")).toEqual(true);
    expect(playStateHtml.includes('data-animation-replay-controls=""')).toEqual(false);
  });

  it("documents animation-name as a reference to already-defined keyframes", () => {
    const html = renderToStaticMarkup(<AnimationNameDemo />);

    expect(html.includes("animation-name only selects an already-defined @keyframes resource.")).toEqual(true);
    expect(html.match(/animation:(spin|pulse|fade-in) animation-name:/g)?.length).toEqual(3);
    expect(html.includes("load their top-level @keyframes automatically")).toEqual(false);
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
    const authoredHtml = renderToStaticMarkup(<AnimationTimelineDemo />) + renderToStaticMarkup(<AnimationRangeStartDemo />) + renderToStaticMarkup(<AnimationRangeEndDemo />);

    expect(generatedHtml.includes(" style=")).toEqual(false);
    expect(authoredHtml.includes(" style=")).toEqual(false);
    expect(authoredHtml.includes("width:220px")).toEqual(false);
    expect(authoredHtml.includes("background:linear-gradient")).toEqual(false);
    expect(authoredHtml.match(/data-scroll-animation-target=""/g)?.length).toEqual(21);
    const timelineHtml = renderToStaticMarkup(<AnimationTimelineDemo />);
    expect(timelineHtml.includes("animation-duration:1600 animation-direction:alternate animation-iteration:infinite animation-timeline:auto")).toEqual(true);
    expect(timelineHtml.includes("animation-duration:1600 animation-timeline:none")).toEqual(true);
    expect(timelineHtml.includes("Time advances automatically; scrolling does not drive this target.")).toEqual(true);
    expect(timelineHtml.includes("No timeline advances this target; scrolling does not change it.")).toEqual(true);
    expect(timelineHtml.match(/animation-duration:auto/g)?.length).toEqual(2);
    expect(authoredHtml.includes("animation-duration:auto")).toEqual(true);
    expect(authoredHtml.includes("animation-play:paused!@motion-reduce")).toEqual(true);
  });

  it("uses standard named range endpoints as bare values", () => {
    const html = renderToStaticMarkup(<AnimationRangeStartDemo />) + renderToStaticMarkup(<AnimationRangeEndDemo />);

    expect(html.includes("animation-range:cover")).toEqual(false);
    expect(html.includes("animation-range-start:scroll")).toEqual(true);
    expect(html.includes("animation-range-end:scroll")).toEqual(true);
    expect(html.includes("animation-range-start:10%")).toEqual(true);
    expect(html.includes("fully contained by, or fully covers, the view-progress visibility range")).toEqual(true);
    expect(html.includes("startmost scroll position of the scroll container underlying the view-progress timeline")).toEqual(true);
    expect(html.includes("endmost scroll position of the scroll container underlying the view-progress timeline")).toEqual(true);
  });
});
