import { specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-accessibility.json";

const FRAME = `stack-row gap:2 min-h:8 p-x:3 rd:$radius-4x border-width:1 ${tone.outline}`;

const rows = [
  specimenRow("focus ring", [
    {
      caption: "focus-ring — Tab to inspect the native keyboard focus indicator.",
      node: (
        <button className={`focus-ring ${FRAME}`} type="button">
          Default perimeter
        </button>
      ),
    },
    {
      caption: "focus-ring · focus-ring--flat — Keep the ring on the edge.",
      node: (
        <button className={`focus-ring focus-ring--flat ${FRAME}`} type="button">
          Flat perimeter
        </button>
      ),
    },
    {
      caption: "focus-ring · focus-ring--inset — Keep the ring inside a clipped container.",
      node: (
        <button className={`focus-ring focus-ring--inset ${FRAME}`} type="button">
          Inset perimeter
        </button>
      ),
    },
    {
      caption: "focus-ring · focused-900 — Choose the site's focused palette at the point of use; keyboard focus still controls when the outline appears.",
      node: (
        <button className={`focus-ring outline-style:solid@focus-visible outline-color:focused-900@focus-visible ${FRAME}`} type="button">
          Themed focus
        </button>
      ),
    },
  ]),
  specimenRow("shadow focus", [
    {
      caption: "focus-shadow — Tab for a 2px ring and 1px gap. Set the gap color to this button's surface; forced colors use a native Highlight outline.",
      node: (
        <button className={`focus-shadow shadow:1x shadow-outline-color:focused-900 shadow-outline-offset-color:neutral-100 bg-color:neutral-100 ${FRAME}`} type="button">
          Shadow perimeter
        </button>
      ),
    },
    {
      caption: "focus-shadow-flat — Independent edge mode without a gap. Select one focus mode per control; allow space outside its border.",
      node: (
        <button className={`focus-shadow-flat shadow:1x shadow-outline-color:focused-900 ${FRAME}`} type="button">
          Shadow edge
        </button>
      ),
    },
    {
      caption: "focus-shadow-within — The same ring on a wrapper whenever focus is anywhere inside it, such as a field shell around its input.",
      node: (
        <label className={`focus-shadow-within d:flex gap:2 align-items:center rd:4x border-width:1 border-color:neutral-500 shadow-outline-color:focused-900 shadow-outline-offset-color:neutral-100 bg-color:neutral-100 p-x:3 p-y:1`}>
          <span>Search</span>
          <input className="min-w:0 flex:1 border-width:0 bg-color:transparent outline-style:none" type="search" />
        </label>
      ),
    },
  ]),
  specimenRow("focus-proxy", [
    {
      caption: "focus-proxy — Show a native-style outline on a wrapper when its own visually hidden input receives keyboard focus.",
      node: (
        <label className={`focus-proxy ${FRAME}`}>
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
  ...officialStory("official-commons--accessibility", rows, ["focus-ring", "focus-ring-focus-ring-flat", "focus-ring-focus-ring-inset", "focus-ring-focused-900", "focus-shadow", "focus-shadow-flat", "focus-shadow-within", "focus-proxy", "sr-only-sr-visible"], learningRules, "accessibility"),
});

export const Accessibility = meta.story({ name: "accessibility" });
