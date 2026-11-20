import { specimenRow, tone } from "@teacss/storybooks";
import { CheckIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./badge.usage.json";

const SOFT = "bg-color:success-200 text-color:success-950 border-color:transparent";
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
      captionKind: "text",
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
      caption: "badge defaults to a 3x radius; ordinary utilities can choose a smaller radius or square corners",
      node: (
        <>
          <span className={`badge ${tone.solid}`}>default</span>
          <span className={`badge rd:1x ${tone.solid}`}>rd:1x</span>
          <span className={`badge rd:0 ${tone.solid}`}>rd:0</span>
        </>
      ),
    },
  ]),
  specimenRow("in context", [
    {
      caption: "flex-shrink:0 white-space:nowrap — a count inside a button keeps its width and never breaks across two lines",
      node: (
        <button className={`btn btn--outline`} type="button">
          Inbox
          <span className={`badge ${tone.solid}`}>+99</span>
        </button>
      ),
    },
    {
      captionKind: "text",
      caption: "in a squeezed row — the label truncates, the badge does not",
      node: (
        <div className="stack-row gap:2 w:[15rem] max-w:100% border-width:1 border-color:neutral-500 rd:4x p:3">
          <a className="label-1x min-w:0 text-truncate" href="#deployment-4821" title="A deployment name long enough to run out of room">
            A deployment name long enough to run out of room
          </a>
          <span className="badge bg-color:general-200 text-color:general-950 border-color:transparent">In review</span>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--badge", rows, ["badge", "badge-link", "the-svg-slot-is-inlined-at-badge-scale", "badge-defaults-to-a-3x-radius-ordinary-utilities-can-choose-a-smaller-radius-or", "flex-shrink-0-white-space-nowrap", "in-a-squeezed-row"], usage, "badge"),
});

export const Badge = meta.story({ name: "badge" });
