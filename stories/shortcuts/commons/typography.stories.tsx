import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

/**
 * Type metrics: a font size paired with the leading that belongs to it, and
 * nothing else. No family, no colour, no emphasis. Most of them step down at
 * `@sm` because controls are touch-sized on small screens and denser once
 * there is room — resize the canvas below 768px and every row here changes.
 */
const FRAME = "d:flex flex-direction:column gap:1 border-width:1 border-color:$color-border rd:$radius-md p:4 w:[26rem] max-w:100% text-color:$color-foreground";
const TAG = "text-color:$color-muted-foreground font-family:mono font-size:1x line-height:1x";
const TRUNCATE_FRAME = "truncate m:0 w:[18rem] max-w:100% border-width:1 border-color:$color-border rd:$radius-md p:3 text-color:$color-foreground";

const SAMPLE = "The quick brown fox jumps over the lazy dog.";

const rows = [
  specimenRow("scale", [
    {
      caption: "text-body \u00b7 text-control \u00b7 text-dense \u00b7 text-caption \u2014 each pairs a size with its leading; all but text-caption step down at @sm",
      node: (
        <div className={FRAME}>
          <span className={TAG}>text-body — 3x/4x, stepping to 2x/3x</span>
          <p className="text-body m:0">{SAMPLE}</p>
          <span className={TAG}>text-control — 3x/3x, stepping to 2x/2x</span>
          <p className="text-control m:0">{SAMPLE}</p>
          <span className={TAG}>text-dense — 2x/2x, stepping to 1x/1x</span>
          <p className="text-dense m:0">{SAMPLE}</p>
          <span className={TAG}>text-caption — 1x/2x, no step</span>
          <p className="text-caption m:0">{SAMPLE}</p>
        </div>
      ),
    },
  ]),
  specimenRow("text-label", [
    {
      caption: "text-label — text-control with the shared 5x label weight, independent of any component family",
      node: (
        <div className={FRAME}>
          <span className="text-label">Workspace name</span>
          <span className={TAG}>text-control · font-weight:5x</span>
        </div>
      ),
    },
  ]),
  specimenRow("text-balance", [
    {
      caption: "text-balance — balances short copy while allowing an unbroken token to wrap safely",
      node: <p className={`${FRAME} text-balance m:0 w:[18rem] font-size:2x line-height:3x`}>A balanced heading with Supercalifragilisticexpialidocious content.</p>,
    },
  ]),
  specimenRow("text-pretty", [
    {
      caption: "text-pretty — improves paragraph wrapping while allowing an unbroken token to wrap safely",
      node: <p className={`${FRAME} text-pretty m:0 w:[18rem] font-size:2x line-height:3x`}>Documentation should wrap into comfortable lines without letting Supercalifragilisticexpialidocious widen the container.</p>,
    },
  ]),
  specimenRow("text-eyebrow", [
    {
      caption: "text-eyebrow — uppercase label metrics without prescribing a font family or colour",
      node: (
        <div className={FRAME}>
          <span className="text-eyebrow">Release notes</span>
          <span className={TAG}>1x/2x · 0.12em tracking · uppercase</span>
        </div>
      ),
    },
  ]),
  specimenRow("text-description", [
    {
      caption: "text-description — text-body with the paragraph's user-agent margin reset",
      node: (
        <div className={FRAME}>
          <p className="text-description">{SAMPLE}</p>
          <span className={TAG}>text-body · m:0</span>
        </div>
      ),
    },
  ]),
  specimenRow("text-field", [
    {
      caption: "text-field \u2014 text-control plus font-family:inherit; identical here, and deliberately so",
      node: (
        <div className={FRAME}>
          <input aria-label="Text field type sample" className="text-field border-width:1 border-color:$color-input rd:$radius-md p-x:3 h:9 h:8@sm bg-color:$color-background" defaultValue={SAMPLE} />
          <p className={`${TAG} m:0`}>
            This workspace&apos;s entry carries a form-control baseline that already sets `font: inherit` on every input, so `text-field` measurably changes nothing here \u2014 measured identical to `text-control`, 14px/20px in the same face. It exists for a consumer whose entry has no such preflight, where a control
            would otherwise fall back to the user-agent face. Do not delete it on the evidence of this workspace alone.
          </p>
        </div>
      ),
    },
  ]),
  specimenRow("plain-list", [
    {
      caption: "plain-list — a list that carries structure rather than bullets",
      node: (
        <ul className={`plain-list ${FRAME}`}>
          <li>First item</li>
          <li>Second item</li>
          <li>Third item</li>
        </ul>
      ),
    },
  ]),
  specimenRow("heading-inherit", [
    {
      caption: "heading-inherit — a nested h1 drops from 28px/700 to the block's own 14px/400",
      node: (
        <div className={FRAME}>
          <div className="heading-inherit text-body">
            <h1>With heading-inherit: the block&apos;s own type</h1>
          </div>
          <div className="text-body text-color:$color-muted-foreground">
            <h1>Without it: the user-agent 2em, bold</h1>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("truncate", [
    {
      caption: "truncate — clips one line and marks the hidden remainder with an ellipsis",
      node: <p className={TRUNCATE_FRAME}>This deliberately long line demonstrates truncation when the available inline size runs out.</p>,
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/typography",
  component: VariantGrid,
  args: { rows },
});

export const Typography = meta.story({ name: "typography" });
