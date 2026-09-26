import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";

const FORCED_TRACK = "bg-color:Canvas@forced-colors border-width:1@forced-colors border-color:CanvasText@forced-colors";
const FORCED_NATIVE = `${FORCED_TRACK} bg-color:Canvas@[&::-webkit-progress-bar]@forced-colors bg-color:CanvasText@[&::-webkit-progress-value]@forced-colors bg-color:CanvasText@[&::-moz-progress-bar]@forced-colors`;
const PRIMARY = `bg-color:$color-neutral-background@[&::-webkit-progress-bar] bg-color:$color-primary-solid@[&::-webkit-progress-value] bg-color:$color-primary-solid@[&::-moz-progress-bar] ${FORCED_NATIVE}`;
const DANGER = `bg-color:$color-neutral-background@[&::-webkit-progress-bar] bg-color:$color-failure@[&::-webkit-progress-value] bg-color:$color-failure@[&::-moz-progress-bar] ${FORCED_NATIVE}`;

function LiveProgress() {
  const [value, setValue] = useState(20);

  return (
    <div className="vstack gap:2 w:[18rem] max-w:100%">
      <progress aria-label="Upload progress" className={`progress ${PRIMARY}`} id="upload-progress" max={100} value={value} />
      <div className="hstack flex-wrap:wrap gap:2">
        <button aria-label="Decrease progress by 30%" className={`btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm ${tone.outline}`} onClick={() => setValue((current) => Math.max(0, current - 30))} type="button">
          Decrease 30%
        </button>
        <button aria-label="Increase progress by 30%" className={`btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm ${tone.outline}`} onClick={() => setValue((current) => Math.min(100, current + 30))} type="button">
          Increase 30%
        </button>
        <output aria-live="polite" className={`text-caption font-variant-numeric:tabular-nums ${tone.muted}`} htmlFor="upload-progress">
          {value}%
        </output>
      </div>
    </div>
  );
}

const rows = [
  specimenRow("progress", [
    {
      caption: "Native progress values share one compact pill track.",
      node: (
        <div className="vstack gap:2 w:[18rem] max-w:100%">
          <progress aria-label="Zero percent" className={`progress ${PRIMARY}`} max={100} value={0} />
          <progress aria-label="Forty percent" className={`progress ${PRIMARY}`} max={100} value={40} />
          <progress aria-label="One hundred percent" className={`progress ${PRIMARY}`} max={100} value={100} />
        </div>
      ),
    },
  ]),
  specimenRow("two-element progress", [
    {
      caption: "A custom indeterminate progress bar omits aria-valuenow.",
      node: (
        <div aria-label="Background task progress" aria-valuemax={100} aria-valuemin={0} className={`progress bg-color:$color-neutral-background ${FORCED_TRACK}`} role="progressbar">
          <span className="progress-indicator progress-indicator--indeterminate bg-color:$color-primary-solid bg-color:CanvasText@forced-colors" />
        </div>
      ),
    },
  ]),
  specimenRow("colour", [
    {
      caption: "Vendor track and value selectors can use a different palette.",
      node: (
        <div className="vstack gap:2 w:[18rem] max-w:100%">
          <progress aria-label="Storage used" className={`progress ${DANGER}`} max={100} value={92} />
          <p className={`m:0 text-caption ${tone.muted}`}>The same geometry, a different palette, written on the element.</p>
        </div>
      ),
    },
  ]),
  specimenRow("live", [
    {
      caption: "Descriptive controls update a politely announced value.",
      node: <LiveProgress />,
    },
  ]),
  specimenRow("indeterminate", [
    {
      caption: "A native progress element without a value is indeterminate.",
      node: (
        <div className="vstack gap:2 w:[18rem] max-w:100%">
          <progress aria-label="Working" className={`progress ${PRIMARY}`} />
        </div>
      ),
    },
  ]),
  specimenRow("overridden", [
    {
      caption: "Explicit utilities can override the default height and radius.",
      node: (
        <div className="vstack gap:2 w:[18rem] max-w:100%">
          <progress aria-label="Sixty percent" className={`progress ${PRIMARY} h:3 rd:0`} max={100} value={60} />
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  component: VariantGrid,
  args: { rows },
});

export const Progress = meta.story({ name: "progress" });
