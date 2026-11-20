import { specimenRow, tone } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./toggle.usage.json";

const TRACK = "border-color:neutral-900 bg-color:neutral-150";
const KNOB = "text-color:neutral-950 bg-color:currentColor@::before";
const ON = "bg-color:primary-900@checked border-color:transparent@checked text-color:neutral-100@checked";

function AriaSwitch() {
  const [checked, setChecked] = useState(true);

  return (
    <span className={`field-row ${tone.text}`}>
      <button aria-checked={checked} aria-labelledby="toggle-aria-updates" className={`toggle ${TRACK} ${KNOB}`} onClick={() => setChecked((current) => !current)} role="switch" type="button" />
      <span id="toggle-aria-updates">Automatic updates</span>
    </span>
  );
}

const rows = [
  specimenRow("toggle", [
    {
      caption: "toggle · bg-color:currentColor@::before — A native checkbox rendered as a switch",
      node: (
        <label className={`field-row ${tone.text}`}>
          <input className={`toggle ${TRACK} ${KNOB}`} defaultChecked type="checkbox" />
          Email notifications
        </label>
      ),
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
          <div className="stack-column gap:1">
            <label className={`field-row ${tone.text}`}>
              <input aria-describedby="toggle-receipts-reason" className={`toggle ${TRACK} ${KNOB}`} disabled type="checkbox" />
              Read receipts
            </label>
            <p className={`prose-2x m:0 ${tone.muted}`} id="toggle-receipts-reason">
              Your admin turned off read receipts for this workspace.
            </p>
          </div>
          <div className="stack-column gap:1">
            <label className={`field-row ${tone.text}`}>
              <input aria-describedby="toggle-audit-reason" className={`toggle ${TRACK} ${KNOB} ${ON}`} defaultChecked disabled type="checkbox" />
              Audit log
            </label>
            <p className={`prose-2x m:0 ${tone.muted}`} id="toggle-audit-reason">
              Audit logging is required on the Enterprise plan.
            </p>
          </div>
        </>
      ),
    },
    {
      caption: ":has(> input:checked) — Only the track's direct input controls its checked appearance",
      node: (
        <div className={`field-row ${tone.text}`}>
          <label className={`toggle ${TRACK} ${KNOB}`}>
            <input aria-labelledby="toggle-wrapped-backup" className="appearance:none w:0 h:0 m:0 p:0 border-width:0" defaultChecked type="checkbox" />
          </label>
          <span id="toggle-wrapped-backup">Nightly backup</span>
        </div>
      ),
    },
  ]),
  specimenRow("wrapped disabled", [
    {
      caption: ":has(> input:disabled) — A disabled direct input dims its visible track",
      node: (
        <div className="stack-column gap:1">
          <div className={`field-row ${tone.text}`}>
            <label className={`toggle ${TRACK} ${KNOB}`}>
              <input aria-describedby="toggle-wrapped-reason" aria-labelledby="toggle-wrapped-retention" className="appearance:none w:0 h:0 m:0 p:0 border-width:0" defaultChecked disabled type="checkbox" />
            </label>
            <span id="toggle-wrapped-retention">Keep deleted files for 30 days</span>
          </div>
          <p className={`prose-2x m:0 ${tone.muted}`} id="toggle-wrapped-reason">
            Your retention policy requires this.
          </p>
        </div>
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
            <input className={`toggle ${TRACK} ${KNOB} ${ON}`} defaultChecked type="checkbox" />
            Show my status
          </label>
          <label className={`stack-row gap:2 ${tone.text}`} dir="rtl" lang="ar">
            <input className={`toggle ${TRACK} ${KNOB} ${ON}`} defaultChecked type="checkbox" />
            إظهار حالتي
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
  ...officialStory("official-components--toggle", rows, ["toggle-bg-color-currentcolor-before", null, "disabled-disabled-and-checked", "has-input-checked", "has-input-disabled", "checked-in-ltr-and-rtl", "field-row-toggle"], usage, "toggle"),
});

export const Toggle = meta.story({ name: "toggle" });
