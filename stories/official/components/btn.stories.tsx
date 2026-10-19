import { blockActivation, specimenRow } from "@teacss/storybooks";
import { LoaderCircleIcon, SettingsIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-btn.json";

const variants = ["btn--primary", "btn--outline", "btn--neutral", "btn--minimal", "btn--general", "btn--success", "btn--warning", "btn--failure"];
const rows = [
  ...variants.map((variant) =>
    specimenRow(variant, [
      {
        caption: "Role colors with hover, immediate press, and a keyboard focus ring.",
        node: (
          <button className={`btn ${variant}`} type="button">
            {variant.replace("btn--", "")}
          </button>
        ),
      },
    ]),
  ),
  specimenRow("btn--large", [
    {
      caption: "48px minimum height, 18px label and 24px inline padding.",
      node: (
        <button className="btn btn--primary btn--large" type="button">
          Create workspace
        </button>
      ),
    },
  ]),
  specimenRow("btn-spinner", [
    {
      caption: "The normal span stays in flow while the spinner appears; the accessible label remains available.",
      node: (
        <button className="btn btn--primary" type="button" aria-busy="true" aria-disabled="true" onClick={blockActivation}>
          <span>Save changes</span>
          <span className="btn-spinner" aria-hidden="true">
            <LoaderCircleIcon className="loading" />
          </span>
        </button>
      ),
    },
  ]),
  specimenRow("btn", [
    {
      caption: "btn — the whole geometry at the default size",
      node: (
        <button className={`btn btn--primary`} type="button">
          Save changes
        </button>
      ),
    },
    {
      caption: "btn--outline — a visible neutral control boundary",
      node: (
        <button className={`btn btn--outline`} type="button">
          Cancel
        </button>
      ),
    },
    {
      caption: "btn on an anchor — the structural class removes the user-agent underline",
      node: (
        <a className={`btn btn--outline`} href="#btn-account">
          Account
        </a>
      ),
    },
  ]),
  specimenRow("icon", [
    {
      caption: "control-icon \u2014 sizes every svg inside and takes it out of the hit test",
      node: (
        <button className={`btn btn--outline`} type="button">
          <SettingsIcon />
          Settings
        </button>
      ),
    },
    {
      caption: "Icon-only buttons compose their square geometry directly",
      node: (
        <button aria-label="Settings" className={`btn aspect-ratio:square p-x:0 btn--outline`} type="button">
          <SettingsIcon />
        </button>
      ),
    },
  ]),
  specimenRow("state", [
    {
      caption: "aria-pressed — native toggle state without a presentation modifier",
      node: (
        <button aria-pressed="true" className={`btn btn--primary`} type="button">
          Pressed
        </button>
      ),
    },
    {
      caption: "disabled — control-base composes look-dimmed@disabled and removes the pointer target",
      node: (
        <button className={`btn btn--primary`} disabled type="button">
          Disabled
        </button>
      ),
    },
    {
      caption: "aria-disabled — visually dimmed while event blocking remains consumer-owned for pointer and keyboard parity",
      node: (
        <button aria-disabled="true" className={`btn btn--primary`} onClick={blockActivation} type="button">
          Aria-disabled
        </button>
      ),
    },
    {
      caption: "Press changes the color immediately without resizing the button",
      node: (
        <button className={`btn btn--primary`} type="button">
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
          <button className={`btn btn--primary`} type="button">
            Approve
          </button>
          <button className={`btn btn--outline`} type="button">
            Edit
          </button>
        </span>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--btn", rows, [...variants, "large", "loading", "solid-button", "outline-button", "anchor", "labelled-icon", "icon-only", "pressed", "disabled", "aria-disabled", "press-color", "compact"], learningRules, "btn"),
});

export const Btn = meta.story({ name: "btn" });
