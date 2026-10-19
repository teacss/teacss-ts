import { specimenRow, tone } from "@teacss/storybooks";
import { type KeyboardEvent as ReactKeyboardEvent, useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-radio.json";

const DOT = "text-color:primary-900 bg-color:currentColor@::before bg-color:Canvas@forced-colors@[&:not(input)] border-color:CanvasText@forced-colors@[&:not(input)] bg-color:CanvasText@forced-colors@[&:not(input)]@::before";
const TICK = "text-color:primary-900 bg-color:currentColor@::after";
const ARIA_OPTIONS = ["ARIA option one", "ARIA option two"] as const;

function AriaRadios() {
  const [selected, setSelected] = useState(0);
  const group = useRef<HTMLSpanElement>(null);

  const select = (index: number) => {
    const next = (index + ARIA_OPTIONS.length) % ARIA_OPTIONS.length;
    setSelected(next);
    group.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    if (event.key === (rtl ? "ArrowLeft" : "ArrowRight") || event.key === "ArrowDown") select(selected + 1);
    else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft") || event.key === "ArrowUp") select(selected - 1);
    else if (event.key === "Home") select(0);
    else if (event.key === "End") select(ARIA_OPTIONS.length - 1);
    else return;
    event.preventDefault();
  };

  return (
    <span aria-label="ARIA radio state" className="stack-row-inline gap:2" onKeyDown={onKeyDown} ref={group} role="radiogroup">
      {ARIA_OPTIONS.map((label, index) => (
        // biome-ignore lint/a11y/useSemanticElements: this specimen demonstrates the ARIA state consumed by custom-control libraries with full radio keyboard behavior.
        <button aria-checked={selected === index} aria-label={label} className={`radio ${tone.inputBare} ${DOT}`} key={label} onClick={() => select(index)} role="radio" tabIndex={selected === index ? 0 : -1} type="button" />
      ))}
    </span>
  );
}

const rows = [
  specimenRow("radio", [
    {
      caption: "radio · bg-color:currentColor@::before — A native radio with a consumer-owned dot colour",
      node: <input aria-label="Checked" className={`radio ${tone.inputBare} ${DOT}`} defaultChecked name="radio-example" type="radio" />,
    },
  ]),
  specimenRow("next to a checkbox", [
    {
      caption: "radio · checkbox — Shared border geometry with distinct marks.",
      node: (
        <>
          <input aria-label="Radio, checked" className={`radio ${tone.inputBare} ${DOT}`} defaultChecked name="radio-compare" type="radio" />
          <input aria-label="Checkbox, checked" className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked type="checkbox" />
        </>
      ),
    },
  ]),
  specimenRow("state", [
    {
      captionKind: "text",
      caption: "native state — Selection and availability come from native attributes.",
      node: (
        <>
          <input aria-label="Unchecked" className={`radio ${tone.inputBare} ${DOT}`} name="radio-state" type="radio" />
          <input aria-label="Checked" className={`radio ${tone.inputBare} ${DOT}`} defaultChecked name="radio-state" type="radio" />
          <input aria-label="Disabled" className={`radio ${tone.inputBare} ${DOT}`} defaultChecked disabled name="radio-disabled" type="radio" />
        </>
      ),
    },
    {
      captionKind: "text",
      caption: "ARIA radio group — Custom buttons use roving focus and arrow keys.",
      node: <AriaRadios />,
    },
  ]),
  specimenRow("a group", [
    {
      caption: "field-group — Related options share one visible group label.",
      node: (
        <fieldset className="field-group w:[20rem] max-w:100%">
          <legend className={`field-legend ${tone.text}`}>Deploy target</legend>
          <label className={`field-row ${tone.text}`}>
            <input className={`radio ${tone.inputBare} ${DOT}`} defaultChecked name="radio-target" type="radio" />
            Production
          </label>
          <label className={`field-row ${tone.text}`}>
            <input className={`radio ${tone.inputBare} ${DOT}`} name="radio-target" type="radio" />
            Staging
          </label>
          <label className={`field-row ${tone.text}`}>
            <input className={`radio ${tone.inputBare} ${DOT}`} name="radio-target" type="radio" />A preview branch, on a label long enough to wrap
          </label>
        </fieldset>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--radio", rows, ["radio-bg-color-currentcolor-before", "radio-checkbox", "native-state", null, "field-group"], learningRules, "radio"),
});

export const Radio = meta.story({ name: "radio" });
