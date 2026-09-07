import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { useId, useRef } from "react";
import preview from "#.storybook/preview";

const SLIDE = "centered rd:$radius-md border-width:1 border-color:$color-border bg-color:$color-muted text-color:$color-muted-foreground text-caption";
const TRACK = "border-width:1 border-color:$color-border rd:$radius-lg p-x:2";
const INLINE_CONTROL = "pos:static@container-max-[18rem] grid-row-start:2@container-max-[18rem] m:0@container-max-[18rem]";

const SLIDES = ["one", "two", "three", "four", "five", "six"];

function CarouselDemo({ vertical = false }: { vertical?: boolean }) {
  const trackId = useId();
  const track = useRef<HTMLDivElement>(null);

  const scroll = (step: number) => {
    const node = track.current;
    if (!node) return;

    node.scrollBy({
      left: vertical ? 0 : step * node.clientWidth,
      top: vertical ? step * node.clientHeight : 0,
    });
  };

  return (
    <div className={vertical ? "carousel-root w:[12rem] m-y:12" : "carousel-root w:[24rem] max-w:100% container-type:inline-size d:grid grid-columns:2 gap:2"}>
      <button aria-controls={trackId} aria-label="Previous slide" className={`carousel-control ${vertical ? "carousel-control--top" : `carousel-control--start ${INLINE_CONTROL} justify-self:start`} btn aspect-ratio:square p-x:0 ${tone.outline}`} onClick={() => scroll(-1)} type="button">
        {vertical ? "↑" : "‹"}
      </button>
      <section aria-label={vertical ? "Vertical slides" : "Slides"} aria-roledescription="carousel" className={vertical ? `carousel carousel--vertical ${TRACK} gap:2 h:[11rem]` : `carousel ${TRACK} gap:2 grid-column:[1/-1] grid-row-start:1`} id={trackId} ref={track}>
        {SLIDES.map((slide, index) => (
          <article aria-label={`${index + 1} of ${SLIDES.length}`} aria-roledescription="slide" className={vertical ? `carousel-item ${SLIDE} h:[5rem]` : `carousel-item ${SLIDE} w:[7rem] h:[5rem]`} key={slide}>
            {slide}
          </article>
        ))}
      </section>
      <button aria-controls={trackId} aria-label="Next slide" className={`carousel-control ${vertical ? "carousel-control--bottom" : `carousel-control--end ${INLINE_CONTROL} justify-self:end`} btn aspect-ratio:square p-x:0 ${tone.outline}`} onClick={() => scroll(1)} type="button">
        {vertical ? "↓" : "›"}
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
      caption: "scrollbar-width:none — hidden scrollbars reserve no layout space; only the lower track overflows",
      node: (
        <div className="vstack gap:2 w:[24rem] max-w:100%">
          <div className={`carousel ${TRACK} gap:2`}>
            <div className={`carousel-item ${SLIDE} w:[7rem] h:[4rem]`}>fits</div>
            <div className={`carousel-item ${SLIDE} w:[7rem] h:[4rem]`}>exactly</div>
          </div>
          <div className={`carousel ${TRACK} gap:2`}>
            {SLIDES.map((slide) => (
              <div className={`carousel-item ${SLIDE} w:[7rem] h:[4rem]`} key={slide}>
                {slide}
              </div>
            ))}
          </div>
        </div>
      ),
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
      caption: "flex:none min-w:0 — consumer widths stay fixed instead of shrinking to fit the track",
      node: (
        <div className={`carousel ${TRACK} w:[24rem] max-w:100%`}>
          {SLIDES.slice(0, 3).map((slide) => (
            <div className={`carousel-item ${SLIDE} w:100% h:[6rem]`} key={slide}>
              slide {slide}
            </div>
          ))}
        </div>
      ),
    },
    {
      caption: "scroll-snap-align:center — alignment remains a utility on each item",
      node: (
        <div className={`carousel ${TRACK} gap:2 w:[24rem] max-w:100%`}>
          {SLIDES.map((slide) => (
            <div className={`carousel-item ${SLIDE} scroll-snap-align:center w:[7rem] h:[5rem]`} key={slide}>
              {slide}
            </div>
          ))}
        </div>
      ),
    },
  ]),
  specimenRow("gestures", [
    {
      caption: "overscroll-behavior-x:contain — boundary gestures stay within the track",
      node: (
        <div className={`carousel ${TRACK} gap:2 w:[20rem] max-w:100%`}>
          {SLIDES.map((slide) => (
            <div className={`carousel-item ${SLIDE} w:[9rem] h:[5rem]`} key={slide}>
              swipe past {slide}
            </div>
          ))}
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Carousel = meta.story({ name: "carousel" });
