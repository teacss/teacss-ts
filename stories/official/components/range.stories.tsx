import { blockActivation, specimenHandler, specimenRow, tone } from "@teacss/storybooks";
import type { KeyboardEvent } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-range.json";

const ACCENT = "accent-color:primary-900";
const TICK = "text-color:neutral-900 font-size:1x line-height:1x";

const rows = [
  specimenRow("range", [
    {
      caption: "range — A labelled native slider with a 44px cross-axis target.",
      node: (
        <div className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="range-volume">
            Volume
          </label>
          <input className={`range ${ACCENT}`} defaultValue={40} id="range-volume" max={100} min={0} type="range" />
        </div>
      ),
    },
    {
      captionKind: "text",
      caption: "constant target — Height stays stable across breakpoints.",
      node: <input aria-label="Cross-axis size is constant across breakpoints" className={`range ${ACCENT} w:[18rem]`} defaultValue={70} type="range" />,
    },
  ]),
  specimenRow("native accent", [
    {
      caption: "accent-color — Native rendering keeps its platform thumb and track.",
      node: (
        <>
          <input aria-label="Primary range" className={`range ${ACCENT} w:[16rem]`} defaultValue={55} type="range" />
          <input aria-label="Destructive range" className="range accent-color:failure-900 w:[16rem]" defaultValue={55} type="range" />
        </>
      ),
    },
  ]),
  specimenRow("range--vertical", [
    {
      caption: "range--vertical — The slider exposes its orientation and increases upward.",
      node: <input aria-label="Vertical volume" aria-orientation="vertical" className={`range range--vertical ${ACCENT}`} defaultValue={65} type="range" />,
    },
  ]),
  specimenRow("measure", [
    {
      caption: "min · max · step — A one-to-five value matches its visible tick labels.",
      node: (
        <div className="field w:[18rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="range-rating">
            Rating
          </label>
          <input className={`range ${ACCENT}`} defaultValue={3} id="range-rating" max={5} min={1} step={1} type="range" />
          <div aria-hidden="true" className={`d:flex w:100% juc:space-between ${TICK}`}>
            <span>1</span>
            <span>2</span>
            <span>3</span>
            <span>4</span>
            <span>5</span>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("state", [
    {
      caption: "disabled · aria-disabled — Both states remain visibly unavailable.",
      node: (
        <>
          <input aria-label="Disabled range" className={`range ${ACCENT} w:[16rem]`} defaultValue={30} disabled type="range" />
          <input
            aria-disabled="true"
            aria-label="ARIA-disabled range"
            className={`range ${ACCENT} w:[16rem]`}
            defaultValue={30}
            onKeyDown={specimenHandler((event: KeyboardEvent<HTMLInputElement>) => {
              if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) blockActivation(event);
            }, '(event) => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) event.preventDefault(); }')}
            onPointerDown={blockActivation}
            type="range"
          />
        </>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--range", rows, ["range", "constant-target", "accent-color", "range-vertical", "min-max-step", "disabled-aria-disabled"], learningRules, "range"),
});

export const Range = meta.story({ name: "range" });
