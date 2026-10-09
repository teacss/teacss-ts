import { specimenRow, tone } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-filter.json";

/** Radio chips use their accessible name as visible generated content. */
const CHIP = "btn appearance:none content:[attr(aria-label)]@::after decoration-line:underline@checked@::after border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 bg-color:primary-200@checked border-color:transparent@checked text-color:primary-950@checked";
const RESET = "btn aspect-ratio:square p-x:0 appearance:none content:['×']@::after border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950";
const NATIVE_RESET = "btn aspect-ratio:square p-x:0 border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950";
const WRAPPED = "btn border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950";
const BUTTON_CHIP = "btn min-w:9 min-w:8@sm p-x:2 decoration-line:underline@aria-pressed border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 bg-color:primary-200@aria-pressed border-color:transparent@aria-pressed text-color:primary-950@aria-pressed";
const GROUP = "m:0 p:0 border-width:0 min-inline-size:0";
const FRAMEWORK_OPTIONS = ["Svelte", "Vue", "React"] as const;

function ButtonFilter() {
  const [selected, setSelected] = useState<(typeof FRAMEWORK_OPTIONS)[number] | null>("Vue");

  return (
    <fieldset className={GROUP}>
      <legend className="sr-only">Framework button filter</legend>
      <div className="filter" data-filter-mode="single">
        <button aria-label="Clear the framework filter" className={`filter-reset ${NATIVE_RESET}`} onClick={() => setSelected(null)} type="button">
          ×
        </button>
        {FRAMEWORK_OPTIONS.map((option) => (
          <button aria-pressed={selected === option} className={BUTTON_CHIP} key={option} onClick={() => setSelected(option)} type="button">
            {option}
          </button>
        ))}
        <button className={BUTTON_CHIP} hidden type="button">
          Hidden option
        </button>
      </div>
    </fieldset>
  );
}

const rows = [
  specimenRow("filter", [
    {
      caption: "filter · filter-reset — single-choice radio filter; unchosen options collapse with filter-choice--collapsed",
      node: (
        <fieldset className={GROUP}>
          <legend className="sr-only">Framework radio filter</legend>
          <div className="filter">
            <input aria-label="Clear the filter" className={`filter-reset ${RESET}`} name="filter-frameworks" type="radio" />
            <input aria-label="Svelte" className={CHIP} name="filter-frameworks" type="radio" />
            <input aria-label="Vue" className={CHIP} name="filter-frameworks" type="radio" />
            <input aria-label="React" className={CHIP} name="filter-frameworks" type="radio" />
            <input aria-label="Solid" className={CHIP} name="filter-frameworks" type="radio" />
          </div>
        </fieldset>
      ),
    },
    {
      caption: "button chips — pressed state selects one option and reveals reset",
      node: <ButtonFilter />,
    },
    {
      caption: "focus guard — keyboard focus reveals every option",
      node: (
        <div className="stack-column gap:2">
          <fieldset className={GROUP}>
            <legend className="sr-only">Sort order</legend>
            <div className="filter">
              <input aria-label="Clear the sort" className={`filter-reset ${RESET}`} name="filter-sort" type="radio" />
              <input aria-label="Newest" className={CHIP} defaultChecked name="filter-sort" type="radio" />
              <input aria-label="Oldest" className={CHIP} name="filter-sort" type="radio" />
              <input aria-label="Most starred" className={CHIP} name="filter-sort" type="radio" />
            </div>
          </fieldset>
          <p className={`m:0 text-caption ${tone.muted}`}>Starts collapsed on “Newest”. Tab into it and the rest reappear.</p>
        </div>
      ),
    },
  ]),
  specimenRow("in a form", [
    {
      caption: "form.filter · input[type=reset] — native form reset",
      node: (
        <form>
          <fieldset className={GROUP}>
            <legend className="sr-only">Framework form filter</legend>
            <div className="filter">
              <input aria-label="Clear the filter" className={NATIVE_RESET} type="reset" value="×" />
              <input aria-label="Svelte" className={CHIP} name="filter-form" type="radio" />
              <input aria-label="Vue" className={CHIP} name="filter-form" type="radio" />
              <input aria-label="React" className={CHIP} name="filter-form" type="radio" />
            </div>
          </fieldset>
        </form>
      ),
    },
  ]),
  specimenRow("multi-select", [
    {
      caption: "checkbox filter — every multi-select option stays visible",
      node: (
        <form>
          <fieldset className={GROUP}>
            <legend className="sr-only">Framework multi-select</legend>
            <div className="filter">
              <input aria-label="Svelte" className={CHIP} name="filter-multi" type="checkbox" />
              <input aria-label="Vue" className={CHIP} defaultChecked name="filter-multi" type="checkbox" />
              <input aria-label="React" className={CHIP} defaultChecked name="filter-multi" type="checkbox" />
              <input aria-label="Clear the filter" className={NATIVE_RESET} type="reset" value="×" />
            </div>
          </fieldset>
        </form>
      ),
    },
  ]),
  specimenRow("the > combinator", [
    {
      caption: "wrapped options remain an ordinary chip row",
      node: (
        <fieldset className={GROUP}>
          <legend className="sr-only">Wrapped framework options</legend>
          <div className="filter">
            <label className={WRAPPED}>
              <input name="filter-wrapped" type="radio" />
              Svelte
            </label>
            <label className={WRAPPED}>
              <input name="filter-wrapped" type="radio" />
              Vue
            </label>
            <label className={WRAPPED}>
              <input name="filter-wrapped" type="radio" />
              React
            </label>
          </div>
        </fieldset>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--filter", rows, ["filter-filter-reset", null, "focus-guard", "form-filter-input-type-reset", "checkbox-filter", "wrapped-options-remain-an-ordinary-chip-row"], learningRules, "filter"),
});

export const Filter = meta.story({ name: "filter" });
