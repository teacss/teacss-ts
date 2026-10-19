import { specimenRow, tone } from "@teacss/storybooks";
import { useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-popover.json";

const SURFACE = "border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 shadow:$shadow-lg";
const PLACEMENTS = [
  "popover-content--block-start",
  "popover-content--block-start-inline-start",
  "popover-content--block-start-inline-end",
  "popover-content--inline-end",
  "popover-content--inline-end-block-start",
  "popover-content--inline-end-block-end",
  "popover-content--block-end",
  "popover-content--block-end-inline-start",
  "popover-content--block-end-inline-end",
  "popover-content--inline-start",
  "popover-content--inline-start-block-start",
  "popover-content--inline-start-block-end",
] as const;

function LivePopover() {
  const closeButton = useRef<HTMLButtonElement>(null);
  const [placement, setPlacement] = useState<(typeof PLACEMENTS)[number]>("popover-content--block-end");
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");

  return (
    <div className="stack-column gap:3 w:100%">
      <div className="stack-row flex-wrap:wrap gap:3">
        <label className="stack-column gap:1 label-2x font-weight:5x text-color:neutral-950" htmlFor="popover-placement">
          Placement
          <select className={`select ${tone.input}`} id="popover-placement" onChange={(event) => setPlacement(PLACEMENTS.find((item) => item === event.currentTarget.value) ?? PLACEMENTS[6])} value={placement}>
            {PLACEMENTS.map((item) => (
              <option key={item} value={item}>
                {item.slice("popover-content--".length)}
              </option>
            ))}
          </select>
        </label>
        <label className="stack-column gap:1 label-2x font-weight:5x text-color:neutral-950" htmlFor="popover-direction">
          Direction
          <select className={`select ${tone.input}`} id="popover-direction" onChange={(event) => setDirection(event.currentTarget.value === "rtl" ? "rtl" : "ltr")} value={direction}>
            <option value="ltr">LTR</option>
            <option value="rtl">RTL</option>
          </select>
        </label>
      </div>
      <div className="d:grid pli:center min-h:[16rem] w:100% border-width:1 border-color:neutral-500 rd:4x bg-color:neutral-150" dir={direction}>
        <div className="popover">
          <button aria-controls="popover-demo" aria-haspopup="dialog" className={`btn btn--outline`} popoverTarget="popover-demo" type="button">
            Open popover
          </button>
          <div
            aria-describedby="popover-demo-description"
            aria-labelledby="popover-demo-title"
            className={`popover-content ${placement} ${SURFACE}`}
            id="popover-demo"
            onToggle={(event) => {
              if (event.newState === "open") closeButton.current?.focus();
            }}
            popover="auto"
            role="dialog"
          >
            <div className="popover-header">
              <h2 className="popover-title" id="popover-demo-title">
                Workspace details
              </h2>
              <p className={`popover-description ${tone.text}`} id="popover-demo-description">
                This native popover keeps light dismissal and Escape behavior in the browser.
              </p>
            </div>
            <button className={`btn btn--outline`} popoverTarget="popover-demo" popoverTargetAction="hide" ref={closeButton} type="button">
              Close
            </button>
          </div>
        </div>
      </div>
      <p className="prose-2x m:0 text-color:neutral-900">Resize the viewport to see collision flipping and the viewport fallback.</p>
    </div>
  );
}

const rows = [
  specimenRow("live", [
    {
      caption: "popover · popover-content · popover-header · popover-title · popover-description — choose all 12 placements, switch direction, resize, then open the native popover",
      node: <LivePopover />,
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--popover", rows, [null], learningRules, "popover"),
});

export const Popover = meta.story({ name: "popover" });
