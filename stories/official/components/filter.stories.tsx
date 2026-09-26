import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";

/** Radio chips use their accessible name as visible generated content. */
const CHIP = "btn appearance:none content:[attr(aria-label)]@::after decoration-line:underline@checked@::after border-color:$color-border bg-color:$color-background text-color:$color-foreground bg-color:$color-primary-solid@checked border-color:transparent@checked text-color:$color-primary-solid-foreground@checked";
const RESET = "btn aspect-ratio:square p-x:0 appearance:none content:['×']@::after border-color:$color-border bg-color:$color-background text-color:$color-foreground";
const NATIVE_RESET = "btn aspect-ratio:square p-x:0 border-color:$color-border bg-color:$color-background text-color:$color-foreground";
const WRAPPED = "btn border-color:$color-border bg-color:$color-background text-color:$color-foreground";
const BUTTON_CHIP = "btn min-w:9 min-w:8@sm p-x:2 decoration-line:underline@aria-pressed border-color:$color-border bg-color:$color-background text-color:$color-foreground bg-color:$color-primary-solid@aria-pressed border-color:transparent@aria-pressed text-color:$color-primary-solid-foreground@aria-pressed";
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
      caption: "filter · filter-reset — single-choice radio filter",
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
        <div className="vstack gap:2">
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
  component: VariantGrid,
  args: { rows },
});

export const Filter = meta.story({ name: "filter" });
