import { specimenRow } from "@teacss/storybooks";
import { type ReactNode, useId, useRef } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-carousel.json";

const SLIDE = "center-flex rd:4x border-width:1 border-color:neutral-500 bg-color:neutral-150 text-color:neutral-900 label-1x";
const TRACK = "border-width:1 border-color:neutral-500 rd:4x p-x:2";
const INLINE_CONTROL = "pos:static@container-max-[18rem] grid-row-start:2@container-max-[18rem] m:0@container-max-[18rem]";

const SLIDES = ["one", "two", "three", "four", "five", "six"];

function ScrollSample({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: this named scroll-snap sample needs a keyboard entry point without separate controls.
    <section aria-label={label} className={`carousel ${TRACK} ${className}`} tabIndex={0}>
      {children}
    </section>
  );
}

function CarouselDemo({ vertical = false, dir, trackDir }: { vertical?: boolean; dir?: "ltr" | "rtl"; trackDir?: "ltr" | "rtl" }) {
  const trackId = useId();
  const track = useRef<HTMLDivElement>(null);
  const nestedDirection = dir !== undefined && trackDir !== undefined && dir !== trackDir;

  const scroll = (step: number) => {
    const node = track.current;
    if (!node) return;

    node.scrollBy({
      left: vertical ? 0 : step * node.clientWidth * (getComputedStyle(node).direction === "rtl" ? -1 : 1),
      top: vertical ? step * node.clientHeight : 0,
    });
  };

  return (
    <div className={vertical ? "carousel-root w:[12rem] m-y:12" : "carousel-root w:[24rem] max-w:100% container-type:inline-size d:grid grid-columns:2 gap:2"} dir={dir}>
      <button
        aria-controls={trackId}
        aria-label="Previous slide"
        className={`carousel-control ${vertical ? "i-x:0 m-x:auto i-t:-12" : `carousel-control--start ${INLINE_CONTROL} jus:[self-start] ${nestedDirection ? "grid-column:2@container-max-[18rem]" : ""}`} btn aspect-ratio:square p-x:0 btn--outline`}
        dir={trackDir}
        onClick={() => scroll(-1)}
        type="button"
      >
        {vertical ? "↑" : <span aria-hidden="true">‹</span>}
      </button>
      <section aria-label={vertical ? "Vertical slides" : "Slides"} aria-roledescription="carousel" className={vertical ? `carousel carousel--vertical ${TRACK} gap:2 h:[11rem]` : `carousel ${TRACK} gap:2 grid-column:[1/-1] grid-row-start:1`} dir={trackDir} id={trackId} ref={track}>
        {SLIDES.map((slide, index) => (
          <article aria-label={`${index + 1} of ${SLIDES.length}`} aria-roledescription="slide" className={vertical ? `carousel-item ${SLIDE} h:[5rem]` : `carousel-item ${SLIDE} w:[7rem] h:[5rem]`} key={slide}>
            {slide}
          </article>
        ))}
      </section>
      <button
        aria-controls={trackId}
        aria-label="Next slide"
        className={`carousel-control ${vertical ? "i-x:0 m-x:auto i-b:-12" : `carousel-control--end ${INLINE_CONTROL} jus:[self-end] ${nestedDirection ? "grid-column:1@container-max-[18rem]" : ""}`} btn aspect-ratio:square p-x:0 btn--outline`}
        dir={trackDir}
        onClick={() => scroll(1)}
        type="button"
      >
        {vertical ? "↓" : <span aria-hidden="true">›</span>}
      </button>
      {!vertical && (
        <button aria-label="Hidden carousel control" className="carousel-control" hidden type="button">
          hidden
        </button>
      )}
    </div>
  );
}

const rows = [
  specimenRow("carousel", [
    {
      caption: "carousel-root · carousel · carousel-item · carousel-control--start/end — controls advance the labelled scroll-snap track",
      node: <CarouselDemo />,
    },
  ]),
  specimenRow("no reserved gutter", [
    {
      caption: "scrollbar-width:none — No reserved scrollbar space. Focus a track and use arrow keys when it overflows.",
      node: (
        <div className="stack-column gap:2 w:[24rem] max-w:100%">
          <ScrollSample label="Two-item carousel" className="gap:2">
            <div className={`carousel-item ${SLIDE} w:[7rem] h:[4rem]`}>fits</div>
            <div className={`carousel-item ${SLIDE} w:[7rem] h:[4rem]`}>exactly</div>
          </ScrollSample>
          <ScrollSample label="Overflowing carousel" className="gap:2">
            {SLIDES.map((slide) => (
              <div className={`carousel-item ${SLIDE} w:[7rem] h:[4rem]`} key={slide}>
                {slide}
              </div>
            ))}
          </ScrollSample>
        </div>
      ),
    },
  ]),
  specimenRow("RTL controls", [
    {
      caption: 'dir="rtl" — Next follows slide order; Previous returns, and the arrows face the matching inline direction.',
      node: <CarouselDemo dir="rtl" />,
    },
  ]),
  specimenRow("track direction", [
    {
      caption: 'section dir="rtl" inside an LTR carousel root — controls follow the track rather than the outer direction.',
      node: <CarouselDemo dir="ltr" trackDir="rtl" />,
    },
  ]),
  specimenRow("carousel--vertical", [
    {
      caption: "carousel--vertical — the same controls and snap behavior follow the block axis",
      node: <CarouselDemo vertical />,
    },
  ]),
  specimenRow("carousel-item", [
    {
      caption: "flex:none min-w:0 — Fixed-width slides. Focus the track and use arrow keys to see more.",
      node: (
        <ScrollSample label="Full-width carousel items" className="w:[24rem] max-w:100%">
          {SLIDES.slice(0, 3).map((slide) => (
            <div className={`carousel-item ${SLIDE} w:100% h:[6rem]`} key={slide}>
              slide {slide}
            </div>
          ))}
        </ScrollSample>
      ),
    },
    {
      caption: "scroll-snap-align:center — Item alignment. Focus the track and use arrow keys to see more.",
      node: (
        <ScrollSample label="Centered carousel items" className="gap:2 w:[24rem] max-w:100%">
          {SLIDES.map((slide) => (
            <div className={`carousel-item ${SLIDE} scroll-snap-align:center w:[7rem] h:[5rem]`} key={slide}>
              {slide}
            </div>
          ))}
        </ScrollSample>
      ),
    },
  ]),
  specimenRow("gestures", [
    {
      caption: "overscroll-behavior-x:contain — Boundary gestures stay within the track; focus it to scroll with arrow keys.",
      node: (
        <ScrollSample label="Carousel gesture boundary" className="gap:2 w:[20rem] max-w:100%">
          {SLIDES.map((slide) => (
            <div className={`carousel-item ${SLIDE} w:[9rem] h:[5rem]`} key={slide}>
              swipe past {slide}
            </div>
          ))}
        </ScrollSample>
      ),
    },
  ]),
  specimenRow("paged", [
    {
      caption: "carousel--paged · carousel-nav · carousel-position — one item at a time with Previous and Next and a live position",
      node: (
        <div className="carousel-root w:[24rem] max-w:100%">
          <div className="carousel carousel--paged">
            <figure className="carousel-item material-surface p:6 m:0">North entrance</figure>
          </div>
          <div className="carousel-nav m-u:2">
            <button aria-disabled="true" className="btn btn--outline" type="button">
              Previous item
            </button>
            <span aria-live="polite" className="carousel-position">
              Item 1 of 4
            </span>
            <button className="btn btn--outline" type="button">
              Next item
            </button>
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--carousel", rows, [null, null, null, null, null, null, null, null, null], learningRules, "carousel"),
});

export const Carousel = meta.story({ name: "carousel" });
