import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-typography.json";

const FRAME = "d:flex flex-direction:column gap:1 border-width:1 border-color:neutral-500 rd:4x p:4 p:2@!sm max-w:100% overflow-wrap:anywhere text-color:neutral-950";
const TAG = "text-color:neutral-900 font-family:mono font-size:1x line-height:1.5 overflow-wrap:anywhere";
const TRUNCATE_FRAME = "text-truncate m:0 w:[18rem] max-w:100% border-width:1 border-color:neutral-500 rd:4x p:3 text-color:neutral-950";

const SAMPLE = "The quick brown fox jumps over the lazy dog.";
const SCALE_SAMPLE = "Clear words. Shared ideas.";
const ROLE_STEPS = [
  ["label-1x", "label-1x-mono", "prose-1x", "prose-1x-mono", "heading-1x", "heading-1x-mono"],
  ["label-2x", "label-2x-mono", "prose-2x", "prose-2x-mono", "heading-2x", "heading-2x-mono"],
  ["label-3x", "label-3x-mono", "prose-3x", "prose-3x-mono", "heading-3x", "heading-3x-mono"],
  ["label-4x", "label-4x-mono", "prose-4x", "prose-4x-mono", "heading-4x", "heading-4x-mono"],
  ["label-5x", "label-5x-mono", "prose-5x", "prose-5x-mono", "heading-5x", "heading-5x-mono"],
  ["label-6x", "label-6x-mono", "prose-6x", "prose-6x-mono", "heading-6x", "heading-6x-mono"],
  ["label-7x", "label-7x-mono", "prose-7x", "prose-7x-mono", "heading-7x", "heading-7x-mono"],
  ["label-8x", "label-8x-mono", "prose-8x", "prose-8x-mono", "heading-8x", "heading-8x-mono"],
  ["label-9x", "label-9x-mono", "prose-9x", "prose-9x-mono", "heading-9x", "heading-9x-mono"],
];

const rows = [
  ...ROLE_STEPS.flatMap((names) =>
    names.map((name) =>
      specimenRow(name, [
        {
          caption: `${name} — fixed size, role leading, and strong emphasis`,
          node: (
            <div className={`${FRAME} w:[26rem]`}>
              <p className={`${name} m:0`}>
                {SCALE_SAMPLE} <strong>Strong words.</strong>
              </p>
            </div>
          ),
        },
      ]),
    ),
  ),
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
  specimenRow("label-1x letter-spacing:[0.12em] text-transform:uppercase", [
    {
      caption: "label-1x letter-spacing:[0.12em] text-transform:uppercase — uppercase label metrics without prescribing a font family or colour",
      node: (
        <div className={`${FRAME} w:[26rem]`}>
          <span className="label-1x letter-spacing:[0.12em] text-transform:uppercase">Release notes</span>
          <span className={TAG}>12/16 · 0.12em tracking · uppercase</span>
        </div>
      ),
    },
  ]),
  specimenRow("prose-2x m:0", [
    {
      caption: "prose-2x m:0 — prose-2x with the paragraph's user-agent margin reset",
      node: (
        <div className={`${FRAME} w:[26rem]`}>
          <p className="prose-2x m:0">{SAMPLE}</p>
          <span className={TAG}>prose-2x · m:0</span>
        </div>
      ),
    },
  ]),
  specimenRow("input font-family:inherit", [
    {
      caption: "input font-family:inherit — responsive control metrics with an inherited font family",
      node: (
        <div className={`${FRAME} w:[26rem]`}>
          <input aria-label="Text field type sample" className="input font-family:inherit border-color:neutral-900 bg-color:neutral-100" defaultValue={SAMPLE} />
          <p className="prose-2x m:0">Keeps 16px text below sm and 14px text from sm. The font family follows the parent, including when form preflight is disabled.</p>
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
          <div className="heading-inherit prose-2x">
            <h3>With heading-inherit: the surrounding text role</h3>
          </div>
          <div className="prose-2x text-color:neutral-900">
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
  ...officialStory("official-commons--typography", rows, [...ROLE_STEPS.flat(), "text-balance", "text-pretty", null, null, null, "plain-list", "heading-inherit", "text-truncate"], learningRules, "typography"),
});

export const Typography = meta.story({ name: "typography" });
