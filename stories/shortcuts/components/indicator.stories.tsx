import { Canvas, specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

/** Indicator placement composes one logical inline axis with one block axis. */
const SURFACE = "d:grid place-items:center rd:$radius-xl border-width:1 border-color:$color-border bg-color:$color-muted text-color:$color-muted-foreground";
const MARK = "bg-color:$color-secondary text-color:$color-foreground border-color:transparent";

const POSITIONS = [
  { classes: "indicator-item--top indicator-item--start", label: "top start" },
  { classes: "indicator-item--top indicator-item--center", label: "top center" },
  { classes: "indicator-item--top indicator-item--end", label: "top end" },
  { classes: "indicator-item--middle indicator-item--start", label: "middle start" },
  { classes: "indicator-item--middle indicator-item--center", label: "middle center" },
  { classes: "indicator-item--middle indicator-item--end", label: "middle end" },
  { classes: "indicator-item--bottom indicator-item--start", label: "bottom start" },
  { classes: "indicator-item--bottom indicator-item--center", label: "bottom center" },
  { classes: "indicator-item--bottom indicator-item--end", label: "bottom end" },
];

const rows = [
  specimenRow("indicator", [
    {
      caption: "indicator · indicator-item — status associated with its target",
      node: (
        <>
          <div className="indicator">
            <span aria-hidden="true" className={`indicator-item badge ${tone.solid}`}>
              12
            </span>
            <a aria-label="Inbox, 12 unread messages" className={`${SURFACE} w:[7rem] h:[5rem] decoration-line:none`} href="#indicator-positions">
              Inbox
            </a>
          </div>
          <div className="indicator">
            <span aria-hidden="true" className={`indicator-item badge ${tone.solid}`}>
              New
            </span>
            <button aria-label="Notifications, new items" className="btn border-color:$color-border text-color:$color-foreground" type="button">
              Notifications
            </button>
          </div>
        </>
      ),
    },
  ]),
  specimenRow("nine positions", [
    {
      caption: "block and inline modifiers compose into nine positions; focus the diagram and use the arrow keys to scroll on narrow screens",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the labelled placement diagram scrolls by keyboard without compressing its labels.
        <section aria-label="Indicator positions" className="scroll-x max-w:100%" tabIndex={0}>
          <Canvas className="w:max p-x:14 p-y:4">
            <div className="indicator" id="indicator-positions">
              {POSITIONS.map((position) => (
                <span aria-hidden="true" className={`indicator-item badge ${position.classes} ${MARK}`} key={position.label}>
                  {position.label}
                </span>
              ))}
              <div className={`${SURFACE} w:[16rem] h:[8rem]`}>content</div>
            </div>
          </Canvas>
        </section>
      ),
    },
  ]),
  specimenRow("responsive", [
    {
      caption: "inline placement changes at the md breakpoint",
      node: (
        <div className="indicator">
          <span aria-hidden="true" className={`indicator-item indicator-item--start indicator-item--end@md badge ${tone.solid}`}>
            moves
          </span>
          <div className={`${SURFACE} w:[14rem] h:[6rem]`}>inline axis</div>
        </div>
      ),
    },
    {
      caption: "block placement changes at the md breakpoint",
      node: (
        <div className="indicator">
          <span aria-hidden="true" className={`indicator-item indicator-item--bottom indicator-item--top@md badge ${tone.solid}`}>
            moves
          </span>
          <div className={`${SURFACE} w:[14rem] h:[6rem]`}>block axis</div>
        </div>
      ),
    },
  ]),
  specimenRow("direction", [
    {
      caption: 'dir="rtl" — logical inline placement mirrors',
      node: (
        <div className="hstack gap:4" dir="rtl">
          <div className="indicator">
            <span aria-hidden="true" className={`indicator-item badge ${tone.solid}`}>
              end
            </span>
            <div className={`${SURFACE} w:[8rem] h:[5rem]`}>افتراضي</div>
          </div>
          <div className="indicator">
            <span aria-hidden="true" className={`indicator-item indicator-item--center badge ${tone.solid}`}>
              center
            </span>
            <div className={`${SURFACE} w:[8rem] h:[5rem]`}>وسط</div>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("overridden", [
    {
      caption: "plain utilities can override low-specificity placement",
      node: (
        <>
          <div className="indicator">
            <span aria-hidden="true" className={`indicator-item indicator-item--bottom badge i-b:2 ${MARK}`}>
              applied
            </span>
            <div className={`${SURFACE} w:[9rem] h:[5rem]`}>i-b:2</div>
          </div>
        </>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Indicator = meta.story({ name: "indicator" });
