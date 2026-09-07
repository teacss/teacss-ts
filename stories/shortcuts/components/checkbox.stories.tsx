import { blockActivation, specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { CheckIcon, MinusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import preview from "#.storybook/preview";

const TICK = "text-color:$color-primary bg-color:currentColor@::after bg-color:Canvas@forced-colors@[&:not(input)] border-color:CanvasText@forced-colors@[&:not(input)] bg-color:CanvasText@forced-colors@[&:not(input)]@::after";

/** `indeterminate` is an IDL property with no attribute; only script sets it. */
function Indeterminate({ className }: { className: string }) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = true;
  }, []);

  return <input aria-label="Some rows selected" className={className} ref={ref} type="checkbox" />;
}

function AriaCheckbox({ initial, label }: { initial: boolean | "mixed"; label: string }) {
  const [checked, setChecked] = useState<boolean | "mixed">(initial);

  // biome-ignore lint/a11y/useSemanticElements: this specimen demonstrates the ARIA state consumed by custom-control libraries while preserving native button activation.
  return <button aria-checked={checked} aria-label={label} className={`checkbox ${tone.inputBare} ${TICK}`} onClick={() => setChecked((value) => (value === "mixed" ? true : !value))} role="checkbox" type="button" />;
}

const rows = [
  specimenRow("checkbox", [
    {
      caption: "checkbox · bg-color:currentColor@::after — A native checkbox with a consumer-owned mark colour",
      node: <input aria-label="Checked" className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked type="checkbox" />,
    },
  ]),
  specimenRow("checkbox-control", [
    {
      caption: "checkbox-control · checkbox-indicator · checkbox-indicator-mixed — sibling SVG marks for unchecked, checked and mixed states",
      node: (
        <>
          <span className="checkbox-control">
            <input aria-label="Overlay unchecked" className={`checkbox peer ${tone.inputBare}`} type="checkbox" />
            <CheckIcon className="checkbox-indicator text-color:$color-primary" />
            <MinusIcon className="checkbox-indicator-mixed text-color:$color-primary" />
          </span>
          <span className="checkbox-control">
            <input aria-label="Overlay checked" className={`checkbox peer ${tone.inputBare}`} defaultChecked type="checkbox" />
            <CheckIcon className="checkbox-indicator text-color:$color-primary" />
            <MinusIcon className="checkbox-indicator-mixed text-color:$color-primary" />
          </span>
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
              <Indeterminate className={`checkbox peer ${tone.inputBare}`} />
              <CheckIcon className="checkbox-indicator text-color:$color-primary" />
              <MinusIcon className="checkbox-indicator-mixed text-color:$color-primary" />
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
          <input aria-label="Unchecked" className={`checkbox ${tone.inputBare} ${TICK}`} type="checkbox" />
          <input aria-label="Checked" className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked type="checkbox" />
          <input aria-label="Disabled" className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked disabled type="checkbox" />
          <input aria-disabled="true" aria-label="Aria-disabled" className={`checkbox ${tone.inputBare} ${TICK}`} defaultChecked onClick={blockActivation} type="checkbox" />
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
            <AriaCheckbox initial label="ARIA checkbox" />
            <AriaCheckbox initial="mixed" label="ARIA mixed checkbox" />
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
        <div className="vstack gap:2 w:[20rem] max-w:100%">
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
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Checkbox = meta.story({ name: "checkbox" });
