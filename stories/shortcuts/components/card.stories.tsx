import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const rows = [
  specimenRow("composition", [
    {
      caption: "card · card-header · card-title · card-description · card-action · card-body · card-footer — the header reserves a trailing action column",
      node: (
        <div className={`card ${tone.card} w:[22rem] max-w:100%`}>
          <div className="card-header">
            <h3 className="card-title">Project settings</h3>
            <p className={`card-description text-caption ${tone.muted}`}>Manage how this project is configured.</p>
            <button aria-label="More project actions" className={`card-action btn aspect-ratio:square p-x:0 ${tone.outline}`} type="button">
              <span aria-hidden="true">…</span>
            </button>
          </div>
          <div className="card-body">Body content sits under the header and carries the block's inline padding.</div>
          <div className="card-footer">
            <button className="btn border-color:$color-border" type="button">
              Cancel
            </button>
            <button className="btn bg-color:$color-primary text-color:$color-primary-foreground border-color:transparent" type="button">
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
        <div className={`card ${tone.card} w:[22rem] max-w:100%`}>
          <div className="card-header">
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
        <div className={`card ${tone.card} w:[22rem] max-w:100%`}>
          <div className="card-header">
            <div className="card-title">
              <h3>Passed in as a slot</h3>
            </div>
            <p className={`card-description text-caption ${tone.muted}`}>The h3 would be 28px and bold on its own.</p>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("body only", [
    {
      caption: "card + card-body — the minimum that reads as a card",
      node: (
        <div className={`card ${tone.card} w:[22rem] max-w:100%`}>
          <div className="card-body">A card needs no header or footer to be a card.</div>
        </div>
      ),
    },
  ]),
  specimenRow("card-media", [
    {
      caption: "card-media \u2014 names the image slot; m:0 kills the UA figure margin that breaks a full-bleed image",
      node: (
        <div className={`card ${tone.card} w:[22rem] max-w:100%`}>
          <figure className="card-media h:[9rem] bg-color:$color-muted">
            <div className="centered h:100% text-caption text-color:$color-muted-foreground">image slot</div>
          </figure>
          <div className="card-body">A vertical card puts its media above the body.</div>
        </div>
      ),
    },
    {
      caption: "card-overlay — card-media is the positioning context; the caption band fills it and pins content to the block end",
      node: (
        <figure className="card-media w:[22rem] max-w:100% h:[9rem] rd:6x bg-color:$color-muted">
          <figcaption className="card-overlay bg-color:$color-foreground/85 text-color:$color-background">
            <strong>Autumn release</strong>
            <span className="text-caption">Media may be an image, video, picture, or SVG.</span>
          </figcaption>
        </figure>
      ),
    },
    {
      caption: "card--side \u2014 the same parts as a row; card's overflow:hidden does the corner work",
      node: (
        <div className={`card card--side ${tone.card} w:[26rem] max-w:100%`}>
          <figure className="card-media w:[8rem] bg-color:$color-muted">
            <div className="centered h:100% text-caption text-color:$color-muted-foreground">media</div>
          </figure>
          <div className="card-body">
            <h3 className="card-title">Side card</h3>
            <p className={`m:0 text-caption ${tone.muted}`}>The media column stretches to the card's height.</p>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("overridden", [
    {
      caption: "card p:0 rd:0 — unconditional utilities beat the structural class",
      node: (
        <div className={`card ${tone.card} rd:0 w:[22rem] max-w:100%`}>
          <div className="card-body p:2">Radius and padding overridden on the element.</div>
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

export const Card = meta.story({ name: "card" });
