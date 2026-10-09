import { specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-accessibility.json";

const FRAME = `stack-row gap:2 min-h:8 p-x:3 rd:$radius-4x border-width:1 ${tone.outline}`;

const rows = [
  specimenRow("focus ring", [
    {
      caption: "look-ring@focus-visible — Tab to inspect the native keyboard focus indicator.",
      node: (
        <button className={`look-ring@focus-visible ${FRAME}`} type="button">
          Default perimeter
        </button>
      ),
    },
    {
      caption: "look-ring-flat@focus-visible — Keep the ring on the edge.",
      node: (
        <button className={`look-ring-flat@focus-visible ${FRAME}`} type="button">
          Flat perimeter
        </button>
      ),
    },
    {
      caption: "look-ring-inset@focus-visible — Keep the ring inside a clipped container.",
      node: (
        <button className={`look-ring-inset@focus-visible ${FRAME}`} type="button">
          Inset perimeter
        </button>
      ),
    },
    {
      caption: "look-ring@focus-visible · focused-900 — Choose the site's focused palette at the point of use; keyboard focus still controls when the outline appears.",
      node: (
        <button className={`look-ring@focus-visible outline-style:solid@focus-visible outline-color:focused-900@focus-visible ${FRAME}`} type="button">
          Themed focus
        </button>
      ),
    },
  ]),
  specimenRow("shadow focus", [
    {
      caption: "look-ring-shadow@focus-visible — Tab for a 2px ring and 1px gap. Set the gap color to this button's surface; forced colors use a native Highlight outline.",
      node: (
        <button className={`look-ring-shadow@focus-visible shadow:1x shadow-outline-color:focused-900 shadow-outline-offset-color:neutral-100 bg-color:neutral-100 ${FRAME}`} type="button">
          Shadow perimeter
        </button>
      ),
    },
    {
      caption: "look-ring-shadow-flat@focus-visible — Independent edge mode without a gap. Select one focus mode per control; allow space outside its border.",
      node: (
        <button className={`look-ring-shadow-flat@focus-visible shadow:1x shadow-outline-color:focused-900 ${FRAME}`} type="button">
          Shadow edge
        </button>
      ),
    },
    {
      caption: "look-ring-shadow@focus-within — The same ring on a wrapper whenever focus is anywhere inside it, such as a field shell around its input.",
      node: (
        <label className={`look-ring-shadow@focus-within d:flex gap:2 ali:center rd:4x border-width:1 border-color:neutral-500 shadow-outline-color:focused-900 shadow-outline-offset-color:neutral-100 bg-color:neutral-100 p-x:3 p-y:1`}>
          <span>Search</span>
          <input className="min-w:0 flex:1 border-width:0 bg-color:transparent outline-style:none" type="search" />
        </label>
      ),
    },
  ]),
  specimenRow("focus on a wrapper", [
    {
      caption: "look-ring@[&:has(>:is(input,textarea,select):focus-visible)] — the trigger sits on the hidden input, so it goes inside :has(); the wrapper shows the ring.",
      node: (
        <label className={`look-ring@[&:has(>:is(input,textarea,select):focus-visible)] ${FRAME}`}>
          <input className="sr-only" type="checkbox" />
          <span aria-hidden="true" className="d:none d:inline@[input:checked~&]">
            ✓
          </span>
          Receive release notes
        </label>
      ),
    },
  ]),
  specimenRow("screen reader", [
    {
      caption: "sr-only · sr-visible — visually hide content and restore it when needed",
      node: (
        <div className={FRAME}>
          <span className="sr-only">Screen-reader-only context</span>
          <span className="sr-visible">Visible content</span>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--accessibility", rows, ["look-ring", "look-ring-flat", "look-ring-inset", "look-ring-focused-900", "look-ring-shadow", "look-ring-shadow-flat", "look-ring-shadow-within", "focus-on-a-wrapper", "sr-only-sr-visible"], learningRules, "accessibility"),
});

export const Accessibility = meta.story({ name: "accessibility" });
