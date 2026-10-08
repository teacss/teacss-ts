import { specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-card.json";

const CARD = "card container-type:inline-size";
const HEADER = "card-header p-x:3 p-x:6@container-min-[20rem] grid-columns:[minmax(0,1fr)] grid-columns:[minmax(0,1fr)_auto]@container-min-[20rem]";
const BODY = "card-body p:3 p:6@container-min-[20rem]";
const ACTION = "btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm";

const rows = [
  specimenRow("composition", [
    {
      caption: "card · card-header · card-title · card-description · card-action · card-body · card-footer — wide containers reserve a trailing action column; narrow containers stack the action",
      node: (
        <div className={`${CARD} ${tone.card} w:[22rem] max-w:100%`}>
          <div className={HEADER}>
            <h3 className="card-title">Project settings</h3>
            <p className={`card-description text-caption ${tone.muted}`}>Manage how this project is configured.</p>
            <button
              aria-label="More project actions"
              className={`card-action grid-column-start:1 grid-column-start:2@container-min-[20rem] grid-row-start:auto grid-row-start:1@container-min-[20rem] grid-row-end:auto grid-row-end:[span_2]@container-min-[20rem] justify-self:start justify-self:end@container-min-[20rem] btn aspect-ratio:square p-x:0 ${tone.outline}`}
              type="button"
            >
              <span aria-hidden="true">…</span>
            </button>
          </div>
          <div className={BODY}>Body content sits under the header and carries the block's inline padding.</div>
          <div className="card-footer p-x:3 p-x:6@container-min-[20rem]">
            <button className={`${ACTION} border-color:neutral-500`} type="button">
              Cancel
            </button>
            <button className={`${ACTION} bg-color:primary-900 text-color:primary-100 border-color:transparent`} type="button">
              Save
            </button>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("card-title", [
    {
      caption: "card-title on the heading itself \u2014 18px/26px/600 regardless of the heading's browser defaults",
      node: (
        <div className={`${CARD} ${tone.card} w:[22rem] max-w:100%`}>
          <div className={HEADER}>
            <h3 className="card-title">Rendered as an h3</h3>
            <p className={`card-description text-caption ${tone.muted}`}>The title keeps the component's size and line height.</p>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("inherited heading", [
    {
      caption: "card-title on a wrapper \u2014 heading-inherit pulls a passed-in h3 down to the block's type",
      node: (
        <div className={`${CARD} ${tone.card} w:[22rem] max-w:100%`}>
          <div className={HEADER}>
            <div className="card-title">
              <h3>Passed in as a slot</h3>
            </div>
            <p className={`card-description text-caption ${tone.muted}`}>Standard resets heading appearance; the h3 keeps its semantic level while card-title sets its presentation.</p>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("body only", [
    {
      caption: "card + card-body — the minimum that reads as a card",
      node: (
        <div className={`${CARD} ${tone.card} w:[22rem] max-w:100%`}>
          <div className={BODY}>A card needs no header or footer to be a card.</div>
        </div>
      ),
    },
  ]),
  specimenRow("card-media", [
    {
      caption: "card-media \u2014 names the image slot; m:0 kills the UA figure margin that breaks a full-bleed image",
      node: (
        <div className={`${CARD} ${tone.card} w:[22rem] max-w:100%`}>
          <figure className="card-media h:[9rem] bg-color:neutral-150">
            <div className="center-flex h:100% text-caption text-color:neutral-900">image slot</div>
          </figure>
          <div className={BODY}>A vertical card puts its media above the body.</div>
        </div>
      ),
    },
    {
      caption: "card-overlay — the caption fills the media and pins content to the block end; narrow containers keep the caption in flow",
      node: (
        <div className="w:[22rem] max-w:100% container-type:inline-size">
          <figure className="card-media min-h:[9rem] h:[9rem]@container-min-[20rem] rd:6x bg-color:neutral-150">
            <figcaption className="card-overlay pos:static pos:absolute@container-min-[20rem] bg-color:neutral-950/85 text-color:neutral-100">
              <strong>Autumn release</strong>
              <span className="text-caption">Media may be an image, video, picture, or SVG.</span>
            </figcaption>
          </figure>
        </div>
      ),
    },
    {
      caption: "card--side — the same parts form a row from a 24rem container; narrow containers stack media above content",
      node: (
        <div className="w:[26rem] max-w:100% container-type:inline-size">
          <div className={`card card--side@container-min-[24rem] ${tone.card} w:100%`}>
            <figure className="card-media center-flex w:100% w:[8rem]@container-min-[24rem] min-h:[6rem] bg-color:neutral-150">
              <div className="center-flex h:100% text-caption text-color:neutral-900">media</div>
            </figure>
            <div className={BODY}>
              <h3 className="card-title">Side card</h3>
              <p className={`m:0 text-caption ${tone.muted}`}>Wide containers place media beside the content.</p>
            </div>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("overridden", [
    {
      caption: "card p:0 rd:0 — unconditional utilities beat the structural class",
      node: (
        <div className={`${CARD} ${tone.card} rd:0 w:[22rem] max-w:100%`}>
          <div className="card-body p:2">Radius and padding overridden on the element.</div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--card", rows, ["card-card-header-card-title-card-description-card-action-card-body-card-footer", "card-title-on-the-heading-itself", "card-title-on-a-wrapper", "card-card-body", "card-media", "card-overlay", "card-side", "card-p-0-rd-0"], learningRules, "card"),
});

export const Card = meta.story({ name: "card" });
