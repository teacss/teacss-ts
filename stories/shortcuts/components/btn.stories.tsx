import { blockActivation, specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { SettingsIcon } from "lucide-react";
import preview from "#.storybook/preview";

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
      caption: "disabled — control-disabled dims and de-clicks",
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
      caption: "press-scale — transform and timing only, collapses under reduced motion",
      node: (
        <button className={`btn press-scale ${tone.solid}`} type="button">
          Press me
        </button>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Btn = meta.story({ name: "btn" });
