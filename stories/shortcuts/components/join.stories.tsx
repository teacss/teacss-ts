import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";

/** Join welds visible direct children; no child class is required. */
const VIEW_OPTIONS = ["Day", "Week", "Month"] as const;

function ViewSwitcher() {
  const [selected, setSelected] = useState<(typeof VIEW_OPTIONS)[number]>("Week");

  return (
    <fieldset className="m:0 p:0 border-width:0 min-inline-size:0">
      <legend className="sr-only">Time range</legend>
      <div className="join">
        <span hidden>Hidden prefix</span>
        {VIEW_OPTIONS.map((option) => (
          <button aria-pressed={selected === option} className={`btn ${selected === option ? tone.solid : tone.card}`} key={option} onClick={() => setSelected(option)} type="button">
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const rows = [
  specimenRow("join", [
    {
      caption: "join — stateful segmented choices with welded visible edges",
      node: <ViewSwitcher />,
    },
    {
      caption: "one visible child keeps its complete radius",
      node: (
        <div className="join">
          <button className={`btn ${tone.card}`} type="button">
            Open details
          </button>
        </div>
      ),
    },
  ]),
  specimenRow("mixed controls", [
    {
      caption: "input and action share one labelled control group",
      node: (
        <div className="field w:[26rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="join-project-search">
            Search projects
          </label>
          <div className="join w:100%">
            <input className={`input ${tone.input} flex:1`} id="join-project-search" placeholder="Repository name" type="search" />
            <button className={`btn ${tone.solid}`} type="button">
              Search
            </button>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("structural segments", [
    {
      caption: "join-text · join-separator — labelled amount with a structural prefix",
      node: (
        <div className="field">
          <label className={`field-label ${tone.text}`} htmlFor="join-amount">
            Amount
          </label>
          <div className="join">
            <span className={`join-text ${tone.card}`}>USD</span>
            <span aria-hidden="true" className="join-separator bg-color:$color-border" />
            <input className={`input ${tone.input} w:[10rem]`} defaultValue="125.00" id="join-amount" inputMode="decimal" />
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("join--block", [
    {
      caption: "join--block — vertically welded actions",
      node: (
        <div className="join join--block w:[12rem]">
          <button className={`btn ${tone.card}`} type="button">
            Duplicate
          </button>
          <button className={`btn ${tone.card}`} type="button">
            Move
          </button>
          <button className={`btn ${tone.card}`} type="button">
            Share
          </button>
        </div>
      ),
    },
    {
      caption: "join--block@md — responsive axis modifier",
      node: (
        <div className="join join--block@md w:[12rem]@md">
          <button className={`btn ${tone.card}`} type="button">
            Duplicate
          </button>
          <button className={`btn ${tone.card}`} type="button">
            Move
          </button>
          <button className={`btn ${tone.card}`} type="button">
            Share
          </button>
        </div>
      ),
    },
  ]),
  specimenRow("direct children only", [
    {
      caption: "direct-child styling applies to an input wrapper",
      node: (
        <div className="field w:[26rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="join-project-name">
            Project name
          </label>
          <div className="join w:100%">
            <span className="hstack flex:1">
              <input className={`input ${tone.input} w:100%`} id="join-project-name" placeholder="Acme" />
            </span>
            <button className={`btn ${tone.solid}`} type="button">
              Save
            </button>
          </div>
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

export const Join = meta.story({ name: "join" });
