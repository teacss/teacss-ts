import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const BOX = `min-h:8 p-x:3 rd:$radius-md border-width:1 ${tone.outline}`;

const rows = [
  specimenRow("reset-fieldset", [
    {
      caption: "reset-fieldset — Removes group box spacing, not legend semantics or native radio behavior.",
      node: (
        <fieldset className="reset-fieldset w:[16rem] max-w:100%">
          <legend className="text-label m-b:2">Delivery method</legend>
          <label className="hstack gap:2">
            <input defaultChecked name="reset-delivery" type="radio" value="email" /> Email
          </label>
          <label className="hstack gap:2">
            <input name="reset-delivery" type="radio" value="post" /> Postal delivery with a longer label that wraps
          </label>
        </fieldset>
      ),
    },
    {
      caption: "disabled fieldset — The reset preserves native disabled inheritance.",
      node: (
        <fieldset className="reset-fieldset w:[16rem] max-w:100%" disabled>
          <legend className="text-label m-b:2">Unavailable delivery methods</legend>
          <label className="hstack gap:2">
            <input defaultChecked name="reset-disabled-delivery" type="radio" value="email" /> Email unavailable
          </label>
          <label className="hstack gap:2">
            <input name="reset-disabled-delivery" type="radio" value="post" /> Post unavailable
          </label>
        </fieldset>
      ),
    },
  ]),
  specimenRow("profiles", [
    {
      caption: "reset-heading · reset-list · reset-button · reset-select · reset-textarea · reset-input · reset-checkbox · reset-radio",
      node: (
        <div className="vstack gap:2 w:[24rem] max-w:100%">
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
          <label className="hstack gap:2">
            <input className={`reset-checkbox w:4 h:4 border-width:1 ${tone.input}`} type="checkbox" /> Checkbox
          </label>
          <label className="hstack gap:2">
            <input className={`reset-radio w:4 h:4 border-width:1 ${tone.input}`} type="radio" /> Radio
          </label>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/commons",
  component: VariantGrid,
  args: { rows },
});

export const Reset = meta.story({ name: "reset" });
