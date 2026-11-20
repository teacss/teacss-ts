import { blockActivation, specimenHandler, specimenRow, tone } from "@teacss/storybooks";
import type { KeyboardEvent } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./range.usage.json";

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
      node: <input aria-label="Cross-axis size is constant across breakpoints" className={`range ${ACCENT} w:[18rem] max-w:100%`} defaultValue={70} type="range" />,
    },
  ]),
  specimenRow("native accent", [
    {
      caption: "accent-color — Native rendering keeps its platform thumb and track.",
      node: (
        <div className="stack-column gap:3 w:[16rem] max-w:100%">
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="range-bass">
              Bass
            </label>
            <input className={`range ${ACCENT}`} defaultValue={55} id="range-bass" type="range" />
          </div>
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="range-treble">
              Treble
            </label>
            <input className="range accent-color:neutral-950" defaultValue={55} id="range-treble" type="range" />
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("range--vertical", [
    {
      caption: "range--vertical — The slider exposes its orientation and increases upward.",
      node: (
        <div className="field ali:start">
          <label className={`field-label ${tone.text}`} htmlFor="range-vertical-volume">
            Volume
          </label>
          <input aria-orientation="vertical" className={`range range--vertical ${ACCENT}`} defaultValue={65} id="range-vertical-volume" type="range" />
        </div>
      ),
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
        <div className="stack-column gap:3 w:[16rem] max-w:100%">
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="range-brightness">
              Brightness
            </label>
            <input aria-describedby="range-brightness-reason" className={`range ${ACCENT}`} defaultValue={30} disabled id="range-brightness" type="range" />
            <p className={`field-hint ${tone.muted}`} id="range-brightness-reason">
              Brightness follows the system setting.
            </p>
          </div>
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="range-contrast">
              Contrast
            </label>
            <input
              aria-describedby="range-contrast-reason"
              aria-disabled="true"
              className={`range ${ACCENT}`}
              defaultValue={30}
              id="range-contrast"
              onKeyDown={specimenHandler((event: KeyboardEvent<HTMLInputElement>) => {
                if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) blockActivation(event);
              }, '(event) => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) event.preventDefault(); }')}
              onPointerDown={blockActivation}
              type="range"
            />
            <p className={`field-hint ${tone.muted}`} id="range-contrast-reason">
              Turn off high contrast mode to adjust contrast.
            </p>
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--range", rows, ["range", "constant-target", "accent-color", "range-vertical", "min-max-step", "disabled-aria-disabled"], usage, "range"),
});

export const Range = meta.story({ name: "range" });
