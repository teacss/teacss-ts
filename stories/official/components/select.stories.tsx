import { blockActivation, specimenHandler, specimenRow, tone } from "@teacss/storybooks";
import type { KeyboardEvent } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./select.usage.json";

const rows = [
  specimenRow("customizable native picker", [
    {
      caption: "select · select--customizable — Opt-in native picker geometry; selection, checkmarks and form reset stay browser-owned.",
      node: (
        <form className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="select-tea">
            Preferred tea
          </label>
          <select className={`select select--customizable ${tone.input}`} id="select-tea" name="tea" defaultValue="sencha">
            <optgroup label="Green teas">
              <option value="sencha">Sencha</option>
              <option value="matcha">Matcha</option>
            </optgroup>
            <option value="oolong">Oolong with a longer description that wraps inside the picker</option>
            <option value="sold-out" disabled>
              Seasonal blend — unavailable
            </option>
          </select>
          <button type="reset" className={`btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm btn--outline`}>
            Reset selection
          </button>
        </form>
      ),
    },
    {
      caption: "select--customizable · RTL — Native direction and keyboard selection are preserved.",
      node: (
        <div className="field w:[20rem] max-w:100%" dir="rtl" lang="ar">
          <label className={`field-label ${tone.text}`} htmlFor="select-tea-rtl">
            الشاي المفضل
          </label>
          <select className={`select select--customizable ${tone.input}`} id="select-tea-rtl" defaultValue="green">
            <option value="green">الشاي الأخضر</option>
            <option value="black">الشاي الأسود</option>
          </select>
        </div>
      ),
    },
  ]),
  specimenRow("select", [
    {
      caption: "select — A labelled native control with a logical trailing indicator.",
      node: (
        <div className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="select-browser">
            Browser
          </label>
          <select aria-describedby="select-browser-hint" className={`select ${tone.input}`} defaultValue="firefox" id="select-browser">
            <option value="chrome">Chrome</option>
            <option value="firefox">Firefox</option>
            <option value="safari">Safari</option>
          </select>
          <p className={`field-hint ${tone.muted}`} id="select-browser-hint">
            The indicator follows the text direction and remains native in forced colours.
          </p>
        </div>
      ),
    },
  ]),
  specimenRow("minimum height", [
    {
      caption: "min-height — The same base supports single-row selects and listboxes.",
      node: (
        <>
          <select className={`select ${tone.input} w:[13rem] max-w:100%`} defaultValue="melbourne" aria-label="Single-row select">
            <option value="melbourne">Melbourne, Victoria, Australia</option>
          </select>
          <select className={`select ${tone.input} w:[13rem] max-w:100%`} defaultValue={["chrome", "safari"]} multiple aria-label="Multi-row select" size={4}>
            <option value="chrome">Chrome</option>
            <option value="firefox">Firefox</option>
            <option value="safari">Safari</option>
            <option value="edge">Edge</option>
          </select>
        </>
      ),
    },
  ]),
  specimenRow("overflow", [
    {
      caption: "text-overflow:ellipsis — Long selected values stay on one line.",
      node: (
        <select className={`select ${tone.input} w:[11rem] max-w:100%`} defaultValue="long" aria-label="Long option">
          <option value="long">A deployment region with an unreasonably long name</option>
          <option value="short">us-east-1</option>
        </select>
      ),
    },
  ]),
  specimenRow("direction", [
    {
      caption: "dir=rtl — Logical padding keeps the indicator at the trailing edge.",
      node: (
        <div className="w:[13rem] max-w:100%" dir="rtl">
          <select className={`select ${tone.input}`} defaultValue="two" aria-label="Right to left select">
            <option value="one" lang="ar">
              الخيار الأول
            </option>
            <option value="two" lang="ar">
              الخيار الثاني
            </option>
          </select>
        </div>
      ),
    },
  ]),
  specimenRow("state", [
    {
      caption: "disabled · aria-disabled — Both states remain visibly unavailable.",
      node: (
        <>
          <div className="field w:[13rem] max-w:100%">
            <label className={`field-label ${tone.text}`} htmlFor="select-plan">
              Plan
            </label>
            <select aria-describedby="select-plan-reason" className={`select ${tone.input}`} defaultValue="team" disabled id="select-plan">
              <option value="team">Team</option>
              <option value="enterprise">Enterprise</option>
            </select>
            <p className={`field-hint ${tone.muted}`} id="select-plan-reason">
              Your plan is set by your contract until 1 Jan 2027.
            </p>
          </div>
          <div className="field w:[13rem] max-w:100%">
            <label className={`field-label ${tone.text}`} htmlFor="select-region">
              Data region
            </label>
            <select
              aria-disabled="true"
              aria-describedby="select-region-reason"
              className={`select ${tone.input}`}
              defaultValue="eu"
              id="select-region"
              onKeyDown={specimenHandler((event: KeyboardEvent<HTMLSelectElement>) => {
                if (event.key.length === 1 || ["Enter", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) blockActivation(event);
              }, '(event) => { if (event.key.length === 1 || ["Enter", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) event.preventDefault(); }')}
              onPointerDown={blockActivation}
            >
              <option value="eu">EU (Frankfurt)</option>
              <option value="us">US (Virginia)</option>
            </select>
            <p className={`field-hint ${tone.muted}`} id="select-region-reason">
              Contact support to move your data to another region.
            </p>
          </div>
        </>
      ),
    },
  ]),
  specimenRow("compact", [
    {
      caption: "compact — a 24px select for filter rows and table cells",
      node: (
        <select aria-label="Compact status filter" className={`select compact ${tone.input} w:[12rem] max-w:100%`} defaultValue="all">
          <option value="all">All statuses</option>
          <option value="leased">Leased</option>
          <option value="vacant">Vacant</option>
        </select>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--select", rows, ["select-select-customizable", "select-customizable-rtl", "select", "min-height", "text-overflow-ellipsis", "dir-rtl", "disabled-aria-disabled", "compact"], usage, "select"),
});

export const Select = meta.story({ name: "select" });
