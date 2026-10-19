import { specimenRow, tone } from "@teacss/storybooks";
import { useId, useRef } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-overlay.json";

function NativeContent() {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  return (
    <div className="popover">
      <button className={`btn look-ring@focus-visible btn--outline`} popoverTarget={id} ref={trigger} type="button">
        Open native content
      </button>
      <div
        aria-label="Workspace details"
        className={`popover-content popover-content--block-end p:0 gap:0 ${tone.text}`}
        id={id}
        onKeyDown={(event) => {
          if (event.key === "Escape") returnFocus.current = true;
        }}
        onToggle={(event) => {
          if (event.newState === "open") {
            returnFocus.current = false;
            close.current?.focus();
          } else if (returnFocus.current) {
            returnFocus.current = false;
            trigger.current?.focus();
          }
        }}
        popover="auto"
        role="dialog"
      >
        <div className="overlay-content">
          <h3 className="popover-title">Workspace details</h3>
          <p className="popover-description">The inner content owns padding and gap. The native outer element owns visibility and placement.</p>
          <button
            className={`btn look-ring@focus-visible btn--outline`}
            popoverTarget={id}
            popoverTargetAction="hide"
            onClick={() => {
              returnFocus.current = true;
            }}
            ref={close}
            type="button"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

const rows = [
  specimenRow("overlay-content", [
    {
      captionKind: "text",
      caption: "Native Popover — outer popover-content p:0 gap:0; inner overlay-content. Escape closes and returns focus.",
      node: <NativeContent />,
    },
    {
      caption: "overlay-content — Flex column, gap:4 and p:4. This inner content owns spacing; the outer surface owns positioning and paint.",
      node: (
        <section aria-label="Overlay content example" className={`material-menu w:[16rem] ${tone.text}`}>
          <div className="overlay-content">
            <h3 className="label-2x font-weight:5x m:0">Workspace details</h3>
            <p className="prose-2x m:0">One padding owner works across different component trees.</p>
            <button className={`btn look-ring@focus-visible btn--outline`} type="button">
              View workspace
            </button>
          </div>
        </section>
      ),
    },
    {
      caption: "overlay-content p:0 — When a Viewport already owns padding, retain only the inner content gap.",
      node: (
        <section aria-label="Padded viewport example" className={`material-menu w:[16rem] ${tone.text}`}>
          <div className="p:4">
            <div className="overlay-content p:0">
              <h3 className="label-2x font-weight:5x m:0">Separate viewport</h3>
              <p className="prose-2x m:0">Current and previous panels remain outside this inner flex gap.</p>
            </div>
          </div>
        </section>
      ),
    },
  ]),
  specimenRow("overlay-bounds", [
    {
      caption: "overlay-bounds — Viewport limits and contained scrolling shared by dropdown, popover and tooltip surfaces; positioning and paint stay consumer-owned.",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the named overflow region needs keyboard access for scrolling.
        <section aria-label="Bounded surface" className={`overlay-bounds w:[16rem] max-w:100% max-h:32 p:4 border-width:1 rd:4x ${tone.text}`} tabIndex={0}>
          <h3 className="label-2x font-weight:5x m:0">A bounded surface</h3>
          <p className="prose-2x m-t:2">Long content can scroll without pushing the surface beyond its viewport. The consumer can choose a smaller size.</p>
          <p className="prose-2x m-t:2">Focus this region and use the arrow keys to read the remaining content.</p>
        </section>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--overlay", rows, [null, "overlay-content", "overlay-content-p-0", "overlay-bounds"], learningRules, "overlay"),
});

export const Overlay = meta.story({ name: "overlay" });
