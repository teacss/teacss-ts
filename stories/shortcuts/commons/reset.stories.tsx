import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const BOX = `min-h:8 p-x:3 rd:$radius-md border-width:1 ${tone.outline}`;

const rows = [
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
