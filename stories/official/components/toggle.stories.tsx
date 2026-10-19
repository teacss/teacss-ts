import { specimenRow, tone } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-toggle.json";

const TRACK = "border-color:neutral-900 bg-color:neutral-150";
const KNOB = "text-color:neutral-950 bg-color:currentColor@::before";
const ON = "bg-color:primary-900@checked border-color:transparent@checked text-color:neutral-100@checked";

function AriaSwitch() {
  const [checked, setChecked] = useState(true);

  return <button aria-checked={checked} aria-label="Automatic updates" className={`toggle ${TRACK} ${KNOB}`} onClick={() => setChecked((current) => !current)} role="switch" type="button" />;
}

const rows = [
  specimenRow("toggle", [
    {
      caption: "toggle · bg-color:currentColor@::before — A native checkbox rendered as a switch",
      node: <input aria-label="Notifications" className={`toggle ${TRACK} ${KNOB}`} defaultChecked type="checkbox" />,
    },
  ]),
  specimenRow("ARIA switch", [
    {
      caption: "aria-checked — A button switch using native click, Enter and Space activation",
      node: <AriaSwitch />,
    },
  ]),
  specimenRow("state", [
    {
      captionKind: "text",
      caption: "disabled · disabled and checked — Native disabled switch states",
      node: (
        <>
          <input aria-label="Disabled, off" className={`toggle ${TRACK} ${KNOB}`} disabled type="checkbox" />
          <input aria-label="Disabled, on" className={`toggle ${TRACK} ${KNOB} ${ON}`} defaultChecked disabled type="checkbox" />
        </>
      ),
    },
    {
      caption: ":has(> input:checked) — Only the track's direct input controls its checked appearance",
      node: (
        <label className={`toggle ${TRACK} ${KNOB}`}>
          <input aria-label="Wrapped input" className="appearance:none w:0 h:0 m:0 p:0 border-width:0" defaultChecked type="checkbox" />
        </label>
      ),
    },
  ]),
  specimenRow("wrapped disabled", [
    {
      caption: ":has(> input:disabled) — A disabled direct input dims its visible track",
      node: (
        <label className={`toggle ${TRACK} ${KNOB}`}>
          <input aria-label="Disabled wrapped input" className="appearance:none w:0 h:0 m:0 p:0 border-width:0" defaultChecked disabled type="checkbox" />
        </label>
      ),
    },
  ]),
  specimenRow("direction", [
    {
      captionKind: "text",
      caption: "checked in LTR and RTL — The thumb follows logical direction without layout animation",
      node: (
        <>
          <label className={`stack-row gap:2 ${tone.text}`} dir="ltr">
            <input aria-label="Left-to-right switch" className={`toggle ${TRACK} ${KNOB} ${ON}`} defaultChecked type="checkbox" />
            LTR
          </label>
          <label className={`stack-row gap:2 ${tone.text}`} dir="rtl">
            <input aria-label="Right-to-left switch" className={`toggle ${TRACK} ${KNOB} ${ON}`} defaultChecked type="checkbox" />
            RTL
          </label>
        </>
      ),
    },
  ]),
  specimenRow("in a label", [
    {
      caption: "field-row · toggle — A switch paired with a visible label",
      node: (
        <div className="stack-column gap:2 w:[20rem] max-w:100%">
          <label className={`field-row ${tone.text}`}>
            <input className={`toggle ${TRACK} ${KNOB} ${ON}`} defaultChecked type="checkbox" />
            Ship build notifications
          </label>
          <label className={`field-row ${tone.text}`}>
            <input className={`toggle ${TRACK} ${KNOB} ${ON}`} type="checkbox" />
            Require review before every deploy, on a label long enough to wrap
          </label>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--toggle", rows, ["toggle-bg-color-currentcolor-before", null, "disabled-disabled-and-checked", "has-input-checked", "has-input-disabled", "checked-in-ltr-and-rtl", "field-row-toggle"], learningRules, "toggle"),
});

export const Toggle = meta.story({ name: "toggle" });
