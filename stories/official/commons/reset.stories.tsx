import { specimenRow, tone } from "@teacss/storybooks";
import { CheckIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-reset.json";

const BOX = `min-h:8 p-x:3 rd:2x border-width:1 ${tone.outline}`;
const CHOICE = "pos:relative d:inline-flex w:5 h:5 flex-shrink:0";
const INPUT = "look-ring@focus-visible d:block w:5 h:5 m:0 border-width:1 border-style:solid border-color:neutral-900 bg-color:neutral-100 border-color:primary-900@checked bg-color:primary-900@checked border-color:neutral-500@disabled bg-color:neutral-150@disabled appearance:auto@forced-colors";
const MARK = "pos:absolute i:0 m:auto pointer-events:none opacity:0 opacity:100@peer-checked d:none@forced-colors";

const rows = [
  specimenRow("reset-fieldset", [
    {
      caption: "reset-fieldset — Removes group box spacing, not legend semantics or native radio behavior.",
      node: (
        <fieldset className="reset-fieldset w:[16rem] max-w:100%">
          <legend className="label-2x font-weight:5x m-b:2">Delivery method</legend>
          <label className="stack-row gap:2">
            <input defaultChecked name="reset-delivery" type="radio" value="email" /> Email
          </label>
          <label className="stack-row gap:2">
            <input name="reset-delivery" type="radio" value="post" /> Postal delivery with a longer label that wraps
          </label>
        </fieldset>
      ),
    },
    {
      captionKind: "text",
      caption: "disabled fieldset — The reset preserves native disabled inheritance.",
      node: (
        <fieldset className="reset-fieldset w:[16rem] max-w:100%" disabled>
          <legend className="label-2x font-weight:5x m-b:2">Unavailable delivery methods</legend>
          <label className="stack-row gap:2">
            <input defaultChecked name="reset-disabled-delivery" type="radio" value="email" /> Email unavailable
          </label>
          <label className="stack-row gap:2">
            <input name="reset-disabled-delivery" type="radio" value="post" /> Post unavailable
          </label>
        </fieldset>
      ),
    },
  ]),
  specimenRow("profiles", [
    {
      captionKind: "code",
      caption: "reset-heading · reset-list · reset-button · reset-select · reset-textarea · reset-input · reset-checkbox · reset-radio",
      node: (
        <div className="stack-column gap:2 w:[24rem] max-w:100%">
          <h3 className="reset-heading">Heading</h3>
          <ul className="reset-list">
            <li>List item</li>
          </ul>
          <button className={`reset-button ${BOX}`} type="button">
            Button
          </button>
          <select aria-label="Reset select" className={`reset-select ${BOX}`} defaultValue="option">
            <option value="option">Select</option>
          </select>
          <textarea aria-label="Reset textarea" className={`reset-textarea ${BOX}`} defaultValue="Textarea" />
          <input aria-label="Reset input" className={`reset-input ${BOX}`} defaultValue="Input" />
        </div>
      ),
    },
  ]),
  specimenRow("reset-checkbox", [
    {
      caption: "reset-checkbox — The reset removes native paint; a sibling mark restores visible checked state. Tab and Space keep native input behavior.",
      node: (
        <div className="stack-column gap:2">
          <label className="stack-row gap:2 min-h:11">
            <span className={CHOICE}>
              <input data-css-peer="" className={`reset-checkbox ${INPUT}`} type="checkbox" />
              <CheckIcon aria-hidden="true" className={`${MARK} w:3 h:3 text-color:neutral-100`} />
            </span>
            Unchecked
          </label>
          <label className="stack-row gap:2 min-h:11">
            <span className={CHOICE}>
              <input data-css-peer="" className={`reset-checkbox ${INPUT}`} defaultChecked type="checkbox" />
              <CheckIcon aria-hidden="true" className={`${MARK} w:3 h:3 text-color:neutral-100`} />
            </span>
            Checked
          </label>
          <label className="stack-row gap:2 min-h:11">
            <span className={CHOICE}>
              <input data-css-peer="" className={`reset-checkbox ${INPUT}`} disabled type="checkbox" />
              <CheckIcon aria-hidden="true" className={`${MARK} w:3 h:3 text-color:neutral-100`} />
            </span>
            Unavailable (disabled)
          </label>
        </div>
      ),
    },
  ]),
  specimenRow("reset-radio", [
    {
      caption: "reset-radio — Two native radios share a name, so selecting either moves the visible dot and preserves keyboard selection.",
      node: (
        <fieldset className="reset-fieldset stack-column gap:2">
          <legend className="label-2x font-weight:5x m-b:2">Choose an option</legend>
          <label className="stack-row gap:2 min-h:11">
            <span className={CHOICE}>
              <input data-css-peer="" className={`reset-radio ${INPUT}`} defaultChecked name="reset-choice" type="radio" value="one" />
              <span aria-hidden="true" className={`${MARK} w:2 h:2 rd:50% bg-color:neutral-100`} />
            </span>
            First option
          </label>
          <label className="stack-row gap:2 min-h:11">
            <span className={CHOICE}>
              <input data-css-peer="" className={`reset-radio ${INPUT}`} name="reset-choice" type="radio" value="two" />
              <span aria-hidden="true" className={`${MARK} w:2 h:2 rd:50% bg-color:neutral-100`} />
            </span>
            Second option
          </label>
          <label className="stack-row gap:2 min-h:11">
            <span className={CHOICE}>
              <input data-css-peer="" className={`reset-radio ${INPUT}`} disabled name="reset-choice" type="radio" value="unavailable" />
              <span aria-hidden="true" className={`${MARK} w:2 h:2 rd:50% bg-color:neutral-100`} />
            </span>
            Unavailable (disabled)
          </label>
        </fieldset>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--reset", rows, ["reset-fieldset", "disabled-fieldset", "reset-heading-reset-list-reset-button-reset-select-reset-textarea-reset-input-re", "reset-checkbox", "reset-radio"], learningRules, "reset"),
});

export const Reset = meta.story({ name: "reset" });
