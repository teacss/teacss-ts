import { specimenRow, tone } from "@teacss/storybooks";
import { useId } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-meter.json";

function MeterDemo() {
  const labelId = useId();

  return (
    <div className="meter w:[18rem] max-w:100%">
      <div className="meter-header">
        <span className="field-label" id={labelId}>
          Storage
        </span>
        <span className={`meter-value ${tone.muted}`}>64%</span>
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: the shortcut documents a custom two-element meter track whose indicator must remain a child. */}
      <div aria-labelledby={labelId} aria-valuemax={100} aria-valuemin={0} aria-valuenow={64} className="meter-track bg-color:neutral-150 bg-color:Canvas@forced-colors border-width:1@forced-colors border-color:CanvasText@forced-colors" role="meter">
        <span className="meter-indicator w:64% bg-color:primary-900 bg-color:CanvasText@forced-colors" />
      </div>
    </div>
  );
}

const rows = [
  specimenRow("meter", [
    {
      caption: "meter · meter-header · meter-value · meter-track · meter-indicator — labelled value with consumer-owned fill",
      node: <MeterDemo />,
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--meter", rows, [null], learningRules, "meter"),
});

export const Meter = meta.story({ name: "meter" });
