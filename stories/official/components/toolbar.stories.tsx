import { specimenRow, VariantGrid } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";

const SURFACE = "border-color:$color-border bg-color:$color-background text-color:$color-foreground";
const CONTROL = `btn ${SURFACE} bg-color:$color-neutral-background@aria-pressed decoration-line:underline@aria-pressed p-x:1@max-sm`;

function Formatting({ title, vertical = false, rtl = false, narrow = false }: { title: string; vertical?: boolean; rtl?: boolean; narrow?: boolean }) {
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);

  return (
    <fieldset className={`m:0 p:0 border-width:0 min-inline-size:0 max-w:100% ${narrow ? "w:[14rem]" : "w:[24rem]"}`} dir={rtl ? "rtl" : "ltr"} lang={rtl ? "ar" : "en"}>
      <legend className="sr-only">{title}</legend>
      <div className={`toolbar ${vertical ? "toolbar--vertical" : ""} ${SURFACE}`} onFocusCapture={(event) => event.target.scrollIntoView({ block: "nearest", inline: "nearest" })}>
        <div className={`toolbar-group ${vertical ? "flex-wrap:wrap" : ""}`}>
          <button aria-pressed={bold} className={CONTROL} onClick={() => setBold(!bold)} type="button">
            {rtl ? "عريض" : "Bold"}
          </button>
          <button aria-pressed={italic} className={CONTROL} onClick={() => setItalic(!italic)} type="button">
            {rtl ? "مائل" : "Italic"}
          </button>
        </div>
        <span aria-hidden="true" className="toolbar-separator border-color:$color-border" />
        <div className={`toolbar-group ${vertical ? "flex-wrap:wrap" : ""}`}>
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
      caption: "toolbar · toolbar--vertical — Groups stack; this example lets controls wrap within each group when space is limited.",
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
        <div className={`toolbar toolbar--vertical max-w:100% ${SURFACE}`}>
          <Formatting title="Nested formatting" />
          <span aria-hidden="true" className="toolbar-separator border-color:$color-border" />
          <p className="m:0 p:2 text-caption">Outer vertical container</p>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  component: VariantGrid,
  args: { rows },
});

export const Toolbar = meta.story({ name: "toolbar" });
