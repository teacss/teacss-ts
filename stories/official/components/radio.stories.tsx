import { specimenRow, tone } from "@teacss/storybooks";
import { type KeyboardEvent as ReactKeyboardEvent, useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./radio.usage.json";

const DOT = "text-color:primary-900 bg-color:currentColor@::before bg-color:Canvas@forced-colors@[&:not(input)] border-color:CanvasText@forced-colors@[&:not(input)] bg-color:CanvasText@forced-colors@[&:not(input)]@::before";
const TICK = "text-color:primary-900 bg-color:currentColor@::after";
const ARIA_OPTIONS = ["Stable", "Beta"] as const;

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
    <span aria-labelledby="radio-channel-label" className={`stack-row-inline gap:4 flex-wrap:wrap ${tone.text}`} onKeyDown={onKeyDown} ref={group} role="radiogroup">
      <span className="field-label" id="radio-channel-label">
        Release channel
      </span>
      {ARIA_OPTIONS.map((label, index) => (
        <span className="field-row" key={label}>
          {/* biome-ignore lint/a11y/useSemanticElements: this specimen demonstrates the ARIA state consumed by custom-control libraries with full radio keyboard behavior. */}
          <button aria-checked={selected === index} aria-labelledby={`radio-channel-${label.toLowerCase()}`} className={`radio ${tone.inputBare} ${DOT}`} onClick={() => select(index)} role="radio" tabIndex={selected === index ? 0 : -1} type="button" />
          <span id={`radio-channel-${label.toLowerCase()}`}>{label}</span>
        </span>
      ))}
    </span>
  );
}

const rows = [
  specimenRow("radio", [
    {
      caption: "radio · bg-color:currentColor@::before — A native radio with a consumer-owned dot colour",
      node: (
        <label className={`field-row ${tone.text}`}>
          <input className={`radio ${tone.inputBare} ${DOT}`} defaultChecked name="radio-example" type="radio" />
          Pay monthly
        </label>
      ),
    },
  ]),
  specimenRow("next to a checkbox", [
    {
      caption: "radio · checkbox — Shared border geometry with distinct marks.",
      node: (
        <>
          <label className={`field-row ${tone.text}`}>
            <input className={`radio ${tone.inputBare} ${DOT}`} defaultChecked name="radio-compare" type="radio" />
            Standard shipping
          </label>
          <label className={`field-row ${tone.text}`}>
            <input className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked type="checkbox" />
            Gift wrap
          </label>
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
          <label className={`field-row ${tone.text}`}>
            <input className={`radio ${tone.inputBare} ${DOT}`} name="radio-state" type="radio" />
            Daily
          </label>
          <label className={`field-row ${tone.text}`}>
            <input className={`radio ${tone.inputBare} ${DOT}`} defaultChecked name="radio-state" type="radio" />
            Weekly
          </label>
          <div className="stack-column gap:1">
            <label className={`field-row ${tone.text}`}>
              <input aria-describedby="radio-annual-reason" className={`radio ${tone.inputBare} ${DOT}`} defaultChecked disabled name="radio-disabled" type="radio" />
              Annual contract
            </label>
            <p className={`prose-2x m:0 ${tone.muted}`} id="radio-annual-reason">
              Your contract is set by your account manager.
            </p>
          </div>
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
  ...officialStory("official-components--radio", rows, ["radio-bg-color-currentcolor-before", "radio-checkbox", "native-state", null, "field-group"], usage, "radio"),
});

export const Radio = meta.story({ name: "radio" });
