import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { CueAfterDemo, CueBeforeDemo, PauseAfterDemo, PauseBeforeDemo, RestAfterDemo, RestBeforeDemo, SpeakDemo, VoiceFamilyDemo } from "./SpeechDemo";

describe("Speech boundary demos", () => {
  it("keeps the seven-column aural rail inside a local horizontal scroller", () => {
    const html = renderToStaticMarkup(<PauseBeforeDemo />);
    const rail = html.match(/<section[^>]*data-speech-aural-rail=""[^>]*>/)?.[0] ?? "";

    expect(rail.includes("d:grid")).toEqual(true);
    expect(rail.includes("grid-columns:[repeat(7,minmax(88px,1fr))]")).toEqual(true);
    expect(rail.includes("box-sizing:border-box")).toEqual(true);
    expect(rail.includes("w:full")).toEqual(true);
    expect(rail.includes("max-w:full")).toEqual(true);
    expect(rail.includes("min-w:0")).toEqual(true);
    expect(rail.includes("overflow-x:auto")).toEqual(true);
    expect(rail.includes("style=")).toEqual(false);
    expect(html.includes('data-speech-example-sample="" class="min-w:0"')).toEqual(true);
  });

  it("uses TeaCSS classes for ordinary speech presentation", () => {
    const html = renderToStaticMarkup(<PauseBeforeDemo />) + renderToStaticMarkup(<SpeakDemo />) + renderToStaticMarkup(<VoiceFamilyDemo />);

    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("grid-columns:[repeat(auto-fit,minmax(150px,1fr))]")).toEqual(true);
    expect(html.includes("bg-color:[color-mix(in_oklab,currentColor_7%,transparent)]")).toEqual(true);
  });

  it("teaches only explicit before and after speech boundaries", () => {
    const html = renderToStaticMarkup(<PauseBeforeDemo />) + renderToStaticMarkup(<PauseAfterDemo />) + renderToStaticMarkup(<RestBeforeDemo />) + renderToStaticMarkup(<RestAfterDemo />) + renderToStaticMarkup(<CueBeforeDemo />) + renderToStaticMarkup(<CueAfterDemo />);

    expect(html.includes("pause-before:strong")).toEqual(true);
    expect(html.includes("pause-after:strong")).toEqual(true);
    expect(html.includes("rest-before:80")).toEqual(true);
    expect(html.includes("rest-after:80")).toEqual(true);
    expect(html.includes("cue-before:url(#chime)")).toEqual(true);
    expect(html.includes("cue-after:none")).toEqual(true);
    expect(html.includes("pause:")).toEqual(false);
    expect(html.includes("rest:")).toEqual(false);
    expect(html.includes("cue:")).toEqual(false);
    expect(html.includes("Boundary shorthands")).toEqual(false);
  });
});
