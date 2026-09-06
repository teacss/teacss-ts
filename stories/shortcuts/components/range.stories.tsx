import { blockActivation, specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const ACCENT = "accent-color:$color-primary";
const TICK = "text-color:$color-muted-foreground font-size:1x line-height:1x";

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
          <input aria-label="Destructive range" className="range accent-color:$color-destructive w:[16rem]" defaultValue={55} type="range" />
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
          <div aria-hidden="true" className={`d:flex justify-content:space-between p-x:2.5 ${TICK}`}>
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
            onKeyDown={(event) => {
              if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) blockActivation(event);
            }}
            onPointerDown={blockActivation}
            type="range"
          />
        </>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Range = meta.story({ name: "range" });
