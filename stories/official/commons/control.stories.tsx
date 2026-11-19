import { specimenRow, tone } from "@teacss/storybooks";
import { CheckIcon, SettingsIcon } from "lucide-react";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./control.usage.json";

/**
 * The control tier is not button-specific: it is a shape, a hit target, an
 * icon slot, and a disabled contract. `btn` is one composition of it. These
 * specimens apply it to anchors, spans and selects to show that.
 */
const TAG = "text-color:neutral-900 font-family:mono font-size:1x line-height:1x";
const CONTROL = "control-base control-wrap max-w:100% overflow-wrap:anywhere p-x:3 p-x:1@!sm";
function CheckableDemo() {
  const [checked, setChecked] = useState(true);
  return (
    <label className="stack-row flex-wrap:wrap max-w:100% overflow-wrap:anywhere gap:2 min-h:8">
      <input checked={checked} className={`checkable-base w:5 h:5 rd:2x border-width:1 ${tone.input} bg-color:primary-900@checked`} onChange={(event) => setChecked(event.currentTarget.checked)} type="checkbox" />
      <span>
        Shared checkable foundation
        <span aria-hidden="true" className="d:block label-1x">
          {checked ? "Checked" : "Unchecked"}
        </span>
      </span>
    </label>
  );
}

function ChoiceMarkerDemo() {
  const [current, setCurrent] = useState("English");
  return (
    <fieldset aria-label="Language choice" className="reset-fieldset stack-row flex-wrap:wrap max-w:100% gap:2">
      <button aria-current={current === "English" ? "true" : undefined} className={`${CONTROL} ${tone.outline}`} onClick={() => setCurrent("English")} type="button">
        English{" "}
        <span aria-hidden="true" className="choice-marker opacity:100@in-aria-[current=true]">
          <CheckIcon className="w:4 h:4" />
        </span>
      </button>
      <button aria-current={current === "中文" ? "true" : undefined} className={`${CONTROL} ${tone.outline}`} onClick={() => setCurrent("中文")} type="button">
        中文{" "}
        <span aria-hidden="true" className="choice-marker opacity:100@in-aria-[current=true]">
          <CheckIcon className="w:4 h:4" />
        </span>
      </button>
    </fieldset>
  );
}
const rows = [
  specimenRow("choice-marker", [{ caption: "A reserved in-flow mark, hidden by default; the consumer reveals it with its own trigger, here opacity:100@in-aria-[current=true]. Choice state and icon remain consumer-owned.", node: <ChoiceMarkerDemo /> }]),
  specimenRow("control-base on any element", [
    {
      caption: "control-base — the same structure on an anchor and a span; utilities supply the box size",
      node: (
        <>
          <a className={`${CONTROL} ${tone.outline}`} href="#control">
            An anchor
          </a>
          <span className={`${CONTROL} ${tone.outline}`} role="presentation">
            A span
          </span>
        </>
      ),
    },
  ]),
  specimenRow("control-icon", [
    {
      captionKind: "text",
      caption: "the escape hatch — :where() keeps the base size at 0-0-0, so a w:/h: utility on the svg wins",
      node: (
        <div className="stack-row flex-wrap:wrap max-w:100% gap:4">
          <span className={`${CONTROL} ${tone.outline}`}>
            <SettingsIcon />
            <span className={TAG}>default</span>
          </span>
          <span className={`${CONTROL} ${tone.outline}`}>
            <SettingsIcon className="w:6 h:6" />
            <span className={TAG}>w:6 h:6</span>
          </span>
        </div>
      ),
    },
  ]),
  specimenRow("disabled controls", [
    {
      caption: "control-base — native disabled dims and removes the pointer target; aria-disabled only dims, so consumers must block pointer and keyboard activation together in their event logic",
      node: (
        <>
          <button className={`${CONTROL} ${tone.outline}`} disabled type="button">
            disabled
          </button>
          <span aria-disabled="true" className={`${CONTROL} ${tone.outline}`}>
            aria-disabled
          </span>
        </>
      ),
    },
  ]),
  specimenRow("disabled fields", [
    {
      caption: "field-base — the form-control contract: the element keeps its pointer events, so the not-allowed cursor renders; control-base removes only a native disabled pointer target",
      node: (
        <div className="stack-column gap:2 w:[20rem] max-w:100%">
          <input aria-label="Disabled input specimen" className={`field-base ${tone.input}`} defaultValue="disabled" disabled />
          <input aria-disabled="true" aria-label="Aria-disabled input specimen" className={`field-base ${tone.input}`} defaultValue="aria-disabled" readOnly />
        </div>
      ),
    },
  ]),
  specimenRow("checkable-base", [
    {
      caption: "checkable-base — the shared native reset, disabled behavior and inline geometry beneath checkbox, radio and toggle",
      node: <CheckableDemo />,
    },
  ]),
  specimenRow("field-base", [
    {
      caption: "field-base + select — shared input metrics with the select-specific arrow geometry",
      node: (
        <div className="stack-column gap:2 w:[20rem] max-w:100%">
          <input aria-label="Text input specimen" className={`field-base ${tone.input}`} defaultValue="A text input" />
          <select aria-label="Select specimen" className={`select ${tone.input}`} defaultValue="two">
            <option value="one">Option one</option>
            <option value="two">Option two</option>
          </select>
        </div>
      ),
    },
  ]),
  specimenRow("density and touch target", [
    {
      caption: "hit-area · comfortable — a 44px touch target on coarse pointers; comfortable restores default metrics inside compact",
      node: (
        <div className="compact stack-row gap:2">
          <button className="btn btn--outline hit-area" type="button">
            Compact
          </button>
          <span className="comfortable">
            <button className="btn btn--outline" type="button">
              Comfortable
            </button>
          </span>
        </div>
      ),
    },
  ]),
  specimenRow("control-wrap", [
    {
      caption: "control-wrap — a button, tab, menu action or pagination link whose label wraps onto several lines; the control keeps its minimum height",
      node: (
        <button className="btn btn--outline control-wrap w:40" type="button">
          Export the quarterly report as a spreadsheet
        </button>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--control", rows, [null, "control-base", "the-escape-hatch", "native-disabled-removes-the-pointer-target-aria-disabled-only-dims-so-consumers", "the-form-control-contract", null, "field-base-select", "hit-area-comfortable", "control-wrap"], usage, "control"),
});

export const Control = meta.story({ name: "control" });
