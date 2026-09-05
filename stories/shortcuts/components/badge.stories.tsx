import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { CheckIcon } from "lucide-react";
import preview from "#.storybook/preview";

const SOFT = "bg-color:$color-success/16 text-color:$color-foreground border-color:transparent";
const rows = [
  specimenRow("badge", [
    {
      caption: "badge — one shape, three tones written as utilities; the medium box is 22px, at least square, and uses a 3x radius",
      node: (
        <>
          <span className={`badge ${tone.solid}`}>New</span>
          <span className={`badge ${tone.outline}`}>Draft</span>
          <span className={`badge ${SOFT}`}>Passing</span>
        </>
      ),
    },
  ]),
  specimenRow("badge--link", [
    {
      caption: "badge--link — a linked badge keeps its compact visual box while a centred transparent pseudo-element raises the pointer target to at least 24px",
      node: (
        <a className={`badge badge--link ${tone.outline}`} href="#badge--link">
          9
        </a>
      ),
    },
  ]),
  specimenRow("icon", [
    {
      caption: "the svg slot is inlined at badge scale — 3.5 dropping to 3 at @sm, not the 4.5/4 control-icon uses, and pointer-events:none so the glyph is never the hit target",
      node: (
        <span className={`badge ${SOFT}`}>
          <CheckIcon />
          Ready
        </span>
      ),
    },
  ]),
  specimenRow("radius is yours", [
    {
      caption: "badge rd:1x — daisyUI's calc(size/2 − border) pill padding is dropped, so squaring the corners does not leave the label crowded against the edge",
      node: (
        <>
          <span className={`badge ${tone.solid}`}>pill</span>
          <span className={`badge rd:1x ${tone.solid}`}>squared</span>
          <span className={`badge rd:0 ${tone.solid}`}>rd:0</span>
        </>
      ),
    },
  ]),
  specimenRow("in context", [
    {
      caption: "flex-shrink:0 white-space:nowrap — a count inside a button keeps its width and never breaks across two lines",
      node: (
        <button className={`btn ${tone.outline}`} type="button">
          Inbox
          <span className={`badge ${tone.solid}`}>+99</span>
        </button>
      ),
    },
    {
      caption: "in a squeezed row — the label truncates, the badge does not",
      node: (
        <div className="hstack gap:2 w:[15rem] max-w:100% border-width:1 border-color:$color-border rd:$radius-md p:3">
          <span className="text-caption min-w:0 truncate">A deployment name long enough to run out of room</span>
          <span className={`badge ${SOFT}`}>In review</span>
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

export const Badge = meta.story({ name: "badge" });
