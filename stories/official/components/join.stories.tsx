import { specimenRow, tone } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-join.json";

/** Join welds visible direct children; no child class is required. */
const VIEW_OPTIONS = ["Day", "Week", "Month"] as const;
const ACTION = "btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm overflow-wrap:anywhere";
const GROUP = "join max-w:100% join--block@container-max-[14rem]";
const FIELD = "field w:[26rem] max-w:100% container-type:inline-size";

function ViewSwitcher() {
  const [selected, setSelected] = useState<(typeof VIEW_OPTIONS)[number]>("Week");

  return (
    <fieldset className="m:0 p:0 border-width:0 min-inline-size:0 w:[16rem] max-w:100% container-type:inline-size">
      <legend className="sr-only">Time range</legend>
      <div className={GROUP}>
        <span hidden>Hidden prefix</span>
        {VIEW_OPTIONS.map((option) => (
          <button aria-pressed={selected === option} className={`${ACTION} decoration-line:underline@aria-pressed ${selected === option ? "btn--primary" : "btn--outline"}`} key={option} onClick={() => setSelected(option)} type="button">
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
        <div className="join max-w:100%">
          <button className={`${ACTION} ${tone.text}`} type="button">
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
        <div className={FIELD}>
          <label className={`field-label ${tone.text}`} htmlFor="join-project-search">
            Search projects
          </label>
          <div className={`${GROUP} w:100%`}>
            <input className={`input ${tone.input} flex:1 w:100%@container-max-[14rem] flex:auto@container-max-[14rem]`} id="join-project-search" placeholder="Repository name" type="search" />
            <button className={`${ACTION} btn--primary`} type="button">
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
        <div className={FIELD}>
          <label className={`field-label ${tone.text}`} htmlFor="join-amount">
            Amount
          </label>
          <div className={GROUP}>
            <span className={`join-text ${tone.text}`}>USD</span>
            <span aria-hidden="true" className="join-separator bg-color:neutral-500" />
            <input className={`input ${tone.input} w:[10rem] max-w:100% w:100%@container-max-[14rem]`} defaultValue="125.00" id="join-amount" inputMode="decimal" />
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("join--block", [
    {
      caption: "join--block — vertically welded actions",
      node: (
        <div className="join join--block w:[12rem] max-w:100%">
          <button className={`${ACTION} ${tone.text}`} type="button">
            Duplicate
          </button>
          <button className={`${ACTION} ${tone.text}`} type="button">
            Move
          </button>
          <button className={`${ACTION} ${tone.text}`} type="button">
            Share
          </button>
        </div>
      ),
    },
    {
      caption: "join--block@md — responsive axis modifier; narrow containers also stack",
      node: (
        <div className="w:[26rem] max-w:100% container-type:inline-size">
          <div className={`${GROUP} join--block@md w:[12rem]@md`}>
            <button className={`${ACTION} ${tone.text}`} type="button">
              Duplicate
            </button>
            <button className={`${ACTION} ${tone.text}`} type="button">
              Move
            </button>
            <button className={`${ACTION} ${tone.text}`} type="button">
              Share
            </button>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("direct children only", [
    {
      caption: "direct-child styling applies to an input wrapper",
      node: (
        <div className={FIELD}>
          <label className={`field-label ${tone.text}`} htmlFor="join-project-name">
            Project name
          </label>
          <div className={`${GROUP} w:100%`}>
            <span className="stack-row flex:1 flex:auto@container-max-[14rem]">
              <input className={`input ${tone.input} w:100%`} id="join-project-name" placeholder="Acme" />
            </span>
            <button className={`${ACTION} btn--primary`} type="button">
              Save
            </button>
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--join", rows, [null, "one-visible-child-keeps-its-complete-radius", "input-and-action-share-one-labelled-control-group", "join-text-join-separator", "join-block", "join-block-md", "direct-child-styling-applies-to-an-input-wrapper"], learningRules, "join"),
});

export const Join = meta.story({ name: "join" });
