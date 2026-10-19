import { specimenRow, tone } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-color-input.json";

function ColorInputDemo() {
  const [color, setColor] = useState("#202020");
  return (
    <div className="field">
      <label className={`field-label ${tone.text}`} htmlFor="color-accent">
        Accent color
      </label>
      <div className="stack-row gap:3">
        <input aria-describedby="color-accent-hint" className={`color-input ${tone.input}`} id="color-accent" onChange={(event) => setColor(event.currentTarget.value)} type="color" value={color} />
        <output className={`font-family:mono ${tone.text}`} htmlFor="color-accent">
          {color}
        </output>
      </div>
      <p className={`field-hint ${tone.muted}`} id="color-accent-hint">
        Opens the native color picker. The value is also shown as text.
      </p>
    </div>
  );
}

const rows = [
  specimenRow("color-input", [{ caption: "color-input — native picker, consumer-owned surface and value", node: <ColorInputDemo /> }]),
  specimenRow("size and state", [
    {
      captionKind: "text",
      caption: "default · resized · disabled — native focus and unavailable state remain intact",
      node: (
        <>
          <input aria-label="Default color" className={`color-input ${tone.input}`} defaultValue="#202020" type="color" />
          <input aria-label="Larger color" className={`color-input ${tone.input} w:12 h:12 w:12@sm h:12@sm`} defaultValue="#646464" type="color" />
          <input aria-label="Unavailable color" className={`color-input ${tone.input}`} defaultValue="#b4b4b4" disabled type="color" />
        </>
      ),
    },
  ]),
  specimenRow("direction", [
    {
      captionKind: "text",
      caption: "RTL — a labelled native color input without physical placement rules",
      node: (
        <label className={`stack-row gap:3 ${tone.text}`} dir="rtl" lang="ar">
          <span>لون التمييز</span>
          <input className={`color-input ${tone.input}`} defaultValue="#202020" type="color" />
        </label>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--color-input", rows, [null, "sizes-and-disabled", "rtl"], learningRules, "color-input"),
});

export const ColorInput = meta.story({ name: "color-input" });
