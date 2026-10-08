import { Canvas, specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-indicator.json";

/** Indicator placement composes one logical inline axis with one block axis. */
const SURFACE = "d:grid place-items:center max-w:100% overflow-wrap:anywhere text-align:center rd:$radius-6x border-width:1 border-color:neutral-500 bg-color:neutral-150 text-color:neutral-950";
const MARK = "bg-color:neutral-150 text-color:neutral-950 border-color:transparent";
const TARGET = "indicator max-w:[calc(100%_-_1.5rem)] m-x:3 m-y:2";
const STATUS = "w:max max-w:[3.5rem] p-x:0.5 white-space:normal overflow-wrap:anywhere h:auto h:auto@sm min-h:5.5 min-h:4.5@sm";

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
          <div className={TARGET}>
            <span aria-hidden="true" className={`indicator-item badge ${STATUS} ${tone.solid}`}>
              12
            </span>
            <a aria-label="Inbox, 12 unread messages" className={`${SURFACE} w:[7rem] min-h:[5rem] decoration-line:none`} href="#indicator-positions">
              Inbox
            </a>
          </div>
          <div className={TARGET}>
            <span aria-hidden="true" className={`indicator-item badge ${STATUS} ${tone.solid}`}>
              New
            </span>
            <button aria-label="Notifications, new items" className="btn max-w:100% white-space:normal overflow-wrap:anywhere h:auto h:auto@sm min-h:9 min-h:8@sm p-x:2 p-t:4 p-b:2 border-color:neutral-500 text-color:neutral-950" type="button">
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
        <div className={TARGET}>
          <span aria-hidden="true" className={`indicator-item indicator-item--start indicator-item--end@md badge ${STATUS} ${tone.solid}`}>
            moves
          </span>
          <div className={`${SURFACE} w:[14rem] min-h:[6rem]`}>inline axis</div>
        </div>
      ),
    },
    {
      caption: "block placement changes at the md breakpoint",
      node: (
        <div className={TARGET}>
          <span aria-hidden="true" className={`indicator-item indicator-item--bottom indicator-item--top@md badge ${STATUS} ${tone.solid}`}>
            moves
          </span>
          <div className={`${SURFACE} w:[14rem] min-h:[6rem]`}>block axis</div>
        </div>
      ),
    },
  ]),
  specimenRow("direction", [
    {
      caption: 'dir="rtl" — logical inline placement mirrors',
      node: (
        <div className="stack-row flex-wrap:wrap max-w:100% gap:4" dir="rtl">
          <div className={TARGET}>
            <span aria-hidden="true" className={`indicator-item badge ${STATUS} ${tone.solid}`}>
              end
            </span>
            <div className={`${SURFACE} w:[8rem] min-h:[5rem]`} lang="ar">
              افتراضي
            </div>
          </div>
          <div className={TARGET}>
            <span aria-hidden="true" className={`indicator-item indicator-item--center badge ${STATUS} ${tone.solid}`}>
              center
            </span>
            <div className={`${SURFACE} w:[8rem] min-h:[5rem]`} lang="ar">
              وسط
            </div>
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
          <div className={TARGET}>
            <span aria-hidden="true" className={`indicator-item indicator-item--bottom badge i-b:2 ${STATUS} ${MARK}`}>
              applied
            </span>
            <div className={`${SURFACE} w:[9rem] min-h:[5rem]`}>i-b:2</div>
          </div>
        </>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory(
    "official-components--indicator",
    rows,
    ["indicator-indicator-item", "block-and-inline-modifiers-compose-into-nine-positions-focus-the-diagram-and-use", "inline-placement-changes-at-the-md-breakpoint", "block-placement-changes-at-the-md-breakpoint", "dir-rtl", "plain-utilities-can-override-low-specificity-placement"],
    learningRules,
    "indicator",
  ),
});

export const Indicator = meta.story({ name: "indicator" });
