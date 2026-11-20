import { blockActivation, specimenRow, tone } from "@teacss/storybooks";
import { CheckIcon, MinusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./checkbox.usage.json";

const TICK = "text-color:primary-900 bg-color:currentColor@::after bg-color:Canvas@forced-colors@[&:not(input)] border-color:CanvasText@forced-colors@[&:not(input)] bg-color:CanvasText@forced-colors@[&:not(input)]@::after";

/** `indeterminate` is an IDL property with no attribute; only script sets it. */
function Indeterminate({ className, ...inputProps }: { className: string; "data-css-peer"?: string }) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = true;
  }, []);

  return <input aria-label="Some rows selected" className={className} ref={ref} type="checkbox" {...inputProps} />;
}

function AriaCheckbox({ id, initial, label }: { id: string; initial: boolean | "mixed"; label: string }) {
  const [checked, setChecked] = useState<boolean | "mixed">(initial);

  return (
    <span className={`field-row ${tone.text}`}>
      {/* biome-ignore lint/a11y/useSemanticElements: this specimen demonstrates the ARIA state consumed by custom-control libraries while preserving native button activation. */}
      <button aria-checked={checked} aria-labelledby={id} className={`checkbox ${tone.inputBare} ${TICK}`} onClick={() => setChecked((value) => (value === "mixed" ? true : !value))} role="checkbox" type="button" />
      <span id={id}>{label}</span>
    </span>
  );
}

const rows = [
  specimenRow("checkbox", [
    {
      caption: "checkbox · bg-color:currentColor@::after — A native checkbox with a consumer-owned mark colour",
      node: (
        <label className={`field-row ${tone.text}`}>
          <input className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked type="checkbox" />
          Email me a weekly summary
        </label>
      ),
    },
  ]),
  specimenRow("checkbox-control", [
    {
      caption: "checkbox-control · checkbox-indicator · checkbox-indicator-mixed — sibling SVG marks hidden by default; the peer input reveals them with opacity:100@peer-checked and opacity:100@peer-indeterminate",
      node: (
        <>
          <label className={`field-row ${tone.text}`}>
            <span className="checkbox-control">
              <input className={`checkbox ${tone.inputBare}`} data-css-peer="" type="checkbox" />
              <CheckIcon aria-hidden="true" className="checkbox-indicator opacity:100@peer-checked d:none@peer-indeterminate text-color:primary-900" />
              <MinusIcon aria-hidden="true" className="checkbox-indicator-mixed opacity:100@peer-indeterminate text-color:primary-900" />
            </span>
            Archive after export
          </label>
          <label className={`field-row ${tone.text}`}>
            <span className="checkbox-control">
              <input className={`checkbox ${tone.inputBare}`} data-css-peer="" defaultChecked type="checkbox" />
              <CheckIcon aria-hidden="true" className="checkbox-indicator opacity:100@peer-checked d:none@peer-indeterminate text-color:primary-900" />
              <MinusIcon aria-hidden="true" className="checkbox-indicator-mixed opacity:100@peer-indeterminate text-color:primary-900" />
            </span>
            Notify the owner
          </label>
        </>
      ),
    },
  ]),
  specimenRow(
    "indeterminate",
    [
      {
        caption: "Native and sibling-mark indeterminate states",
        node: (
          <>
            <Indeterminate className={`checkbox ${tone.inputBare} ${TICK}`} />
            <span className="checkbox-control">
              <Indeterminate className={`checkbox ${tone.inputBare}`} data-css-peer="" />
              <CheckIcon aria-hidden="true" className="checkbox-indicator opacity:100@peer-checked d:none@peer-indeterminate text-color:primary-900" />
              <MinusIcon aria-hidden="true" className="checkbox-indicator-mixed opacity:100@peer-indeterminate text-color:primary-900" />
            </span>
          </>
        ),
      },
    ],
    { code: false },
  ),
  specimenRow("state", [
    {
      caption: "unchecked · checked · disabled · aria-disabled — Native control states",
      node: (
        <>
          <label className={`field-row ${tone.text}`}>
            <input className={`checkbox ${tone.inputBare} ${TICK}`} type="checkbox" />
            Comments
          </label>
          <label className={`field-row ${tone.text}`}>
            <input className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked type="checkbox" />
            Mentions
          </label>
          <div className="stack-column gap:1">
            <label className={`field-row ${tone.text}`}>
              <input aria-describedby="checkbox-billing-reason" className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked disabled type="checkbox" />
              Billing alerts
            </label>
            <p className={`prose-2x m:0 ${tone.muted}`} id="checkbox-billing-reason">
              Only billing admins can change billing alerts.
            </p>
          </div>
          <div className="stack-column gap:1">
            <label className={`field-row ${tone.text}`}>
              <input aria-describedby="checkbox-security-reason" aria-disabled="true" className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked onClick={blockActivation} type="checkbox" />
              Security alerts
            </label>
            <p className={`prose-2x m:0 ${tone.muted}`} id="checkbox-security-reason">
              Security alerts stay on for every workspace owner.
            </p>
          </div>
        </>
      ),
    },
  ]),
  specimenRow(
    "ARIA checkbox",
    [
      {
        caption: "aria-checked=true · aria-checked=mixed — Stateful button controls with native activation",
        node: (
          <>
            <AriaCheckbox id="checkbox-aria-paid" initial label="Paid invoices" />
            <AriaCheckbox id="checkbox-aria-all" initial="mixed" label="All invoices" />
          </>
        ),
      },
    ],
    { code: false },
  ),
  specimenRow("in a label", [
    {
      caption: "field-row + checkbox — flex-shrink:0 keeps the box square next to a label long enough to wrap, and vertical-align:middle is what lines it up when the row is not a flex container",
      node: (
        <div className="stack-column gap:2 w:[20rem] max-w:100%">
          <label className={`field-row ${tone.text}`}>
            <input className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked type="checkbox" />
            Email me about releases
          </label>
          <label className={`field-row ${tone.text}`}>
            <input className={`checkbox ${tone.inputBare} ${TICK}`} type="checkbox" />
            Email me about security advisories, which runs to two lines at this width
          </label>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--checkbox", rows, ["checkbox-bg-color-currentcolor-after", "checkbox-control-checkbox-indicator-checkbox-indicator-mixed", null, "unchecked-checked-disabled-aria-disabled", null, "field-row-checkbox"], usage, "checkbox"),
});

export const Checkbox = meta.story({ name: "checkbox" });
