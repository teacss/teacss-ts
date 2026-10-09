import { blockActivation, specimenRow, tone } from "@teacss/storybooks";
import { SettingsIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-btn.json";

const rows = [
  specimenRow("btn", [
    {
      caption: "btn — the whole geometry at the default size",
      node: (
        <button className={`btn ${tone.solid}`} type="button">
          Save changes
        </button>
      ),
    },
    {
      caption: "btn + outline utilities",
      node: (
        <button className={`btn ${tone.outline}`} type="button">
          Cancel
        </button>
      ),
    },
    {
      caption: "btn on an anchor — the structural class removes the user-agent underline",
      node: (
        <a className={`btn ${tone.outline}`} href="#btn-account">
          Account
        </a>
      ),
    },
  ]),
  specimenRow("icon", [
    {
      caption: "control-icon \u2014 sizes every svg inside and takes it out of the hit test",
      node: (
        <button className={`btn ${tone.outline}`} type="button">
          <SettingsIcon />
          Settings
        </button>
      ),
    },
    {
      caption: "Icon-only buttons compose their square geometry directly",
      node: (
        <button aria-label="Settings" className={`btn aspect-ratio:square p-x:0 ${tone.outline}`} type="button">
          <SettingsIcon />
        </button>
      ),
    },
  ]),
  specimenRow("state", [
    {
      caption: "aria-pressed — native toggle state without a presentation modifier",
      node: (
        <button aria-pressed="true" className={`btn ${tone.solid}`} type="button">
          Pressed
        </button>
      ),
    },
    {
      caption: "disabled — control-base composes look-dimmed@disabled and removes the pointer target",
      node: (
        <button className={`btn ${tone.solid}`} disabled type="button">
          Disabled
        </button>
      ),
    },
    {
      caption: "aria-disabled — visually dimmed while event blocking remains consumer-owned for pointer and keyboard parity",
      node: (
        <button aria-disabled="true" className={`btn ${tone.solid}`} onClick={blockActivation} type="button">
          Aria-disabled
        </button>
      ),
    },
    {
      caption: "look-pressed@active — scale on press with the transition on the base; reduced motion keeps scale:none",
      node: (
        <button className={`btn transition-property:[scale] transition-duration:150 transition-timing:ease-out transition:none@motion-reduce look-pressed@active ${tone.solid}`} type="button">
          Press me
        </button>
      ),
    },
  ]),
  specimenRow("compact", [
    {
      caption: "compact — 24px controls with 14/20 text at every width; set it on a toolbar or table and every control inside follows",
      node: (
        <span className="compact d:inline-flex gap:2 ali:center">
          <button className={`btn ${tone.solid}`} type="button">
            Approve
          </button>
          <button className={`btn ${tone.outline}`} type="button">
            Edit
          </button>
        </span>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--btn", rows, ["solid-button", "outline-button", "anchor", "labelled-icon", "icon-only", "pressed", "disabled", "aria-disabled", "look-pressed", "compact"], learningRules, "btn"),
});

export const Btn = meta.story({ name: "btn" });
