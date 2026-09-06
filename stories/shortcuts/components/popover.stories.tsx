import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { useRef } from "react";
import preview from "#.storybook/preview";

const SURFACE = "border-color:$color-border bg-color:$color-popover text-color:$color-popover-foreground shadow:$shadow-lg";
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

  return (
    <div className="popover">
      <button aria-controls="popover-demo" aria-haspopup="dialog" className={`btn ${tone.outline}`} popoverTarget="popover-demo" type="button">
        Open popover
      </button>
      <div
        aria-describedby="popover-demo-description"
        aria-labelledby="popover-demo-title"
        className={`popover-content popover-content--block-end ${SURFACE}`}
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
          <p className={`popover-description ${tone.muted}`} id="popover-demo-description">
            This native popover keeps light dismissal and Escape behavior in the browser.
          </p>
        </div>
        <button className={`btn ${tone.outline}`} popoverTarget="popover-demo" popoverTargetAction="hide" ref={closeButton} type="button">
          Close
        </button>
      </div>
    </div>
  );
}

const rows = [
  specimenRow("live", [
    {
      caption: "popover · popover-content · popover-header · popover-title · popover-description — native opening, Escape and light dismissal",
      node: <LivePopover />,
    },
  ]),
  specimenRow(
    "placement",
    PLACEMENTS.map((placement) => ({
      caption: `${placement} — logical anchor placement with collision flipping`,
      node: (
        <div className="centered min-h:12">
          <code className="text-caption">{placement}</code>
        </div>
      ),
    })),
    { code: false },
  ),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Popover = meta.story({ name: "popover" });
