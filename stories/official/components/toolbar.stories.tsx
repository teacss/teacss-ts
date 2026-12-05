import { specimenRow } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./toolbar.usage.json";

const CONTROL = "btn btn--minimal p-x:1@max-sm";

function Formatting({ title, vertical = false, rtl = false, narrow = false }: { title: string; vertical?: boolean; rtl?: boolean; narrow?: boolean }) {
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);

  return (
    <fieldset className={`m:0 p:0 border-width:0 min-inline-size:0 max-w:100% ${narrow ? "w:[14rem]" : "w:[24rem]"}`} dir={rtl ? "rtl" : "ltr"} lang={rtl ? "ar" : "en"}>
      <legend className="sr-only">{title}</legend>
      <div className={`toolbar ${vertical ? "toolbar--vertical toolbar--wrap" : ""} text-color:neutral-950`} onFocusCapture={(event) => event.target.scrollIntoView({ block: "nearest", inline: "nearest" })}>
        <div className="toolbar-group">
          <button aria-pressed={bold} className={CONTROL} onClick={() => setBold(!bold)} type="button">
            {rtl ? "عريض" : "Bold"}
          </button>
          <button aria-pressed={italic} className={CONTROL} onClick={() => setItalic(!italic)} type="button">
            {rtl ? "مائل" : "Italic"}
          </button>
        </div>
        <span aria-hidden="true" className="toolbar-separator border-color:neutral-500" />
        <div className="toolbar-group">
          <button aria-pressed={underline} className={CONTROL} onClick={() => setUnderline(!underline)} type="button">
            {rtl ? "تسطير" : "Underline"}
          </button>
        </div>
      </div>
      <p className={`m:0 p:3 overflow-wrap:anywhere ${bold ? "font-weight:700" : "font-weight:400"} ${italic ? "font-style:italic" : "font-style:normal"} ${underline ? "decoration-line:underline" : "decoration-line:none"}`}>{rtl ? "معاينة تنسيق النص" : "A preview of your formatting."}</p>
    </fieldset>
  );
}

const rows = [
  specimenRow("toolbar", [
    {
      caption: "toolbar · toolbar-group · toolbar-separator — Structural styling only. These native buttons use Tab, not toolbar arrow-key navigation.",
      node: <Formatting title="Horizontal formatting" />,
    },
  ]),
  specimenRow("vertical", [
    {
      caption: "toolbar--vertical stacks groups. toolbar--wrap lets each group and its button labels wrap within the available width.",
      node: <Formatting title="Vertical formatting" vertical />,
    },
  ]),
  specimenRow("RTL and overflow", [
    {
      caption: "dir=rtl — Logical ordering and separator geometry follow the writing direction.",
      node: <Formatting title="تنسيق النص" rtl />,
    },
    {
      caption: "overflow-x:auto — Controls retain their size. This example's focus handler scrolls them fully into view; the class provides no JavaScript.",
      node: <Formatting title="Narrow formatting" narrow />,
    },
  ]),
  specimenRow("nested ownership", [
    {
      caption: "toolbar-separator — Only the directly owning toolbar selects the rule axis; a nested horizontal toolbar keeps its vertical rule.",
      node: (
        <div className={`toolbar toolbar--vertical max-w:100% text-color:neutral-950`}>
          <Formatting title="Nested formatting" />
          <span aria-hidden="true" className="toolbar-separator border-color:neutral-500" />
          <p className="m:0 p:2 label-1x">Outer vertical container</p>
        </div>
      ),
    },
  ]),
  specimenRow("docked", [
    {
      caption: "toolbar--block-start · toolbar--block-end — Docked to the top and bottom of a card, which clips; each bar is square and keeps one line toward the text.",
      node: (
        <div className="card max-w:100% w:[24rem]">
          <fieldset className="m:0 p:0 border-width:0 min-inline-size:0">
            <legend className="sr-only">Document formatting</legend>
            <div className="toolbar toolbar--block-start text-color:neutral-950">
              <div className="toolbar-group">
                <button aria-pressed="true" className={CONTROL} type="button">
                  Bold
                </button>
                <button aria-pressed="false" className={CONTROL} type="button">
                  Italic
                </button>
              </div>
            </div>
          </fieldset>
          <p className="card-body overflow-wrap:anywhere">The pane's text sits between a bar docked to its top and one docked to its bottom.</p>
          <fieldset className="m:0 p:0 border-width:0 min-inline-size:0">
            <legend className="sr-only">Document status</legend>
            <div className="toolbar toolbar--block-end text-color:neutral-950">
              <button className={CONTROL} type="button">
                Word count
              </button>
            </div>
          </fieldset>
        </div>
      ),
    },
    {
      caption: "toolbar--vertical toolbar--inline-start — Docked to the start edge of a side card; the flex fieldset lets the bar's line run the pane's full height.",
      node: (
        <div className="card card--side max-w:100% w:[24rem]">
          <fieldset className="d:flex flex-shrink:0 m:0 p:0 border-width:0 min-inline-size:0">
            <legend className="sr-only">Drawing tools</legend>
            <div className="toolbar toolbar--vertical toolbar--inline-start text-color:neutral-950">
              <button aria-pressed="true" className="btn btn--minimal" type="button">
                Pen
              </button>
              <button aria-pressed="false" className="btn btn--minimal" type="button">
                Shape
              </button>
            </div>
          </fieldset>
          <p className="card-body flex-grow:1 overflow-wrap:anywhere">The canvas starts after the bar's line.</p>
        </div>
      ),
    },
    {
      caption: "toolbar--vertical toolbar--inline-end — Docked to the end edge of a side card, after the content; right-to-left text moves it to the left.",
      node: (
        <div className="card card--side max-w:100% w:[24rem]">
          <p className="card-body flex-grow:1 overflow-wrap:anywhere">The canvas ends at the bar's line.</p>
          <fieldset className="d:flex flex-shrink:0 m:0 p:0 border-width:0 min-inline-size:0">
            <legend className="sr-only">Layer tools</legend>
            <div className="toolbar toolbar--vertical toolbar--inline-end text-color:neutral-950">
              <button aria-pressed="false" className="btn btn--minimal" type="button">
                Hide
              </button>
              <button aria-pressed="false" className="btn btn--minimal" type="button">
                Lock
              </button>
            </div>
          </fieldset>
        </div>
      ),
    },
  ]),
  specimenRow("menu", [
    {
      caption: "dropdown-panel--popover — A toolbar clips menus as card does, so More opens a native popover anchored to its trigger, above it when there is no room below. The panel follows the toolbar inside the fieldset.",
      node: (
        <fieldset className="m:0 p:0 border-width:0 min-inline-size:0 max-w:100% w:[24rem]">
          <legend className="sr-only">Document actions</legend>
          <div className="toolbar text-color:neutral-950">
            <div className="toolbar-group">
              <button aria-pressed="true" className={CONTROL} type="button">
                Bold
              </button>
              <button aria-pressed="false" className={CONTROL} type="button">
                Italic
              </button>
            </div>
            <span aria-hidden="true" className="toolbar-separator" />
            <button className={`${CONTROL} anchor-name:--toolbar-more`} popoverTarget="toolbar-more" type="button">
              More
            </button>
          </div>
          <div className="dropdown-panel dropdown-panel--popover position-anchor:--toolbar-more position-area:[block-end_span-inline-end] position-try:flip-block m-block:1@[.dropdown-panel&] gap:px text-color:neutral-950" id="toolbar-more" popover="auto">
            <button className="menu-action" type="button">
              Archive
            </button>
            <button className="menu-action" type="button">
              Move to folder
            </button>
          </div>
        </fieldset>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--toolbar", rows, [null, null, null, null, null, null, null, null, null], usage, "toolbar"),
});

export const Toolbar = meta.story({ name: "toolbar" });
