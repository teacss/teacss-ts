import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-typography.json";

/**
 * Numbered scales pair size, leading and tracking without built-in breakpoints
 * or implicit emphasis. Semantic text roles retain their existing responsive
 * metrics. Samples choose their own colour and heading weight.
 */
const FRAME = "d:flex flex-direction:column gap:1 border-width:1 border-color:neutral-500 rd:$radius-4x p:4 p:2@!sm max-w:100% overflow-wrap:anywhere text-color:neutral-950";
const TAG = "text-color:neutral-900 font-family:mono font-size:1x line-height:1.5 overflow-wrap:anywhere";
const TRUNCATE_FRAME = "text-truncate m:0 w:[18rem] max-w:100% border-width:1 border-color:neutral-500 rd:$radius-4x p:3 text-color:neutral-950";

const SAMPLE = "The quick brown fox jumps over the lazy dog.";
const SCALE_SAMPLE = "Clear words. Shared ideas.";
const SCALE_PAIRS = [
  { text: "text-1x", heading: "heading-1x" },
  { text: "text-2x", heading: "heading-2x" },
  { text: "text-3x", heading: "heading-3x" },
  { text: "text-4x", heading: "heading-4x" },
  { text: "text-5x", heading: "heading-5x" },
  { text: "text-6x", heading: "heading-6x" },
  { text: "text-7x", heading: "heading-7x" },
  { text: "text-8x", heading: "heading-8x" },
  { text: "text-9x", heading: "heading-9x" },
];

const rows = [
  ...SCALE_PAIRS.map(({ text, heading }) =>
    specimenRow(
      `${text} · ${heading}`,
      [
        {
          caption: `${text} — size, leading and tracking`,
          node: (
            <div className={`${FRAME} w:[26rem]`}>
              <p className={`${text} m:0`}>{SCALE_SAMPLE}</p>
            </div>
          ),
        },
        {
          caption: `${heading} · font-weight:7x — weight is explicit`,
          node: (
            <div className={`${FRAME} w:[26rem]`}>
              <h3 className={`${heading} font-weight:7x m:0`}>{SCALE_SAMPLE}</h3>
            </div>
          ),
        },
      ],
      { code: false, stacked: false },
    ),
  ),
  specimenRow("scale", [
    {
      caption: "text-body \u00b7 text-control \u00b7 text-dense \u00b7 text-caption \u2014 each pairs a size with its leading; all but text-caption step down at @sm",
      node: (
        <div className={`${FRAME} w:[26rem]`}>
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
        <div className={`${FRAME} w:[26rem]`}>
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
        <div className={`${FRAME} w:[26rem]`}>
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
        <div className={`${FRAME} w:[26rem]`}>
          <p className="text-description">{SAMPLE}</p>
          <span className={TAG}>text-body · m:0</span>
        </div>
      ),
    },
  ]),
  specimenRow("text-field", [
    {
      caption: "text-field — responsive control metrics with an inherited font family",
      node: (
        <div className={`${FRAME} w:[26rem]`}>
          <input aria-label="Text field type sample" className="text-field border-width:1 border-color:neutral-900 rd:$radius-4x p-x:3 h:9 h:8@sm bg-color:neutral-100" defaultValue={SAMPLE} />
          <p className="text-description">Uses text-control sizing and line height. The font family follows the parent, including when form preflight is disabled.</p>
        </div>
      ),
    },
  ]),
  specimenRow("plain-list", [
    {
      caption: "plain-list — a list that carries structure rather than bullets",
      node: (
        <ul className={`plain-list ${FRAME} w:[26rem]`}>
          <li>First item</li>
          <li>Second item</li>
          <li>Third item</li>
        </ul>
      ),
    },
  ]),
  specimenRow("heading-inherit", [
    {
      caption: "heading-inherit — nested headings inherit size, weight and line height; Standard preflight also inherits heading metrics",
      node: (
        <div className={`${FRAME} w:[26rem]`}>
          <div className="heading-inherit text-body">
            <h3>With heading-inherit: the surrounding text role</h3>
          </div>
          <div className="text-body text-color:neutral-900">
            <h3>With preflight alone: the same inherited metrics</h3>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("text-truncate", [
    {
      caption: "text-truncate — clips one line and marks the hidden remainder with an ellipsis",
      node: <p className={TRUNCATE_FRAME}>This deliberately long line demonstrates truncation when the available inline size runs out.</p>,
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory(
    "official-commons--typography",
    rows,
    [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, "text-body-text-control-text-dense-text-caption", "text-label", "text-balance", "text-pretty", "text-eyebrow", "text-description", "text-field", "plain-list", "heading-inherit", "text-truncate"],
    learningRules,
    "typography",
  ),
});

export const Typography = meta.story({ name: "typography" });
