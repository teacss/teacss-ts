import { Canvas, specimenHandler, specimenRow, tone } from "@teacss/storybooks";
import { type KeyboardEvent, useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-dropdown.json";

const PANEL = "bg-color:neutral-100 text-color:neutral-950 border-color:neutral-500 max-inline-size:100% overflow-wrap:anywhere";
const ROOT = "dropdown max-w:100% min-inline-size:0";
const TRIGGER = "btn max-w:100% min-inline-size:0 white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm overflow-wrap:anywhere";
const POPOVER_PANEL = "bg-color:neutral-100 text-color:neutral-950 border-color:neutral-500";
const SLOT = "flex-direction:column w:[17rem] h:[14rem]";
const ITEM = "btn w:100% min-inline-size:0 white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm text-align:start justify-content:start border-color:transparent text-color:neutral-950";

function FloatingPanel() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: delegates Escape from the native trigger and panel controls without adding a focus stop.
    <div
      className="stack-column gap:2 max-w:100%"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}
    >
      <button aria-controls="dropdown-floating-example" aria-expanded={open} className={`${TRIGGER} ${tone.outline}`} onClick={() => setOpen(!open)} ref={trigger} type="button">
        Toggle floating panel
      </button>
      <section aria-label="Floating panel" className={`dropdown-panel dropdown-panel--floating ${PANEL}`} hidden={!open} id="dropdown-floating-example">
        <p className="m:0 p:2">The consumer owns visibility and position.</p>
        <button className={ITEM} onClick={close} type="button">
          Close floating panel
        </button>
      </section>
    </div>
  );
}

function closeDropdownOnEscape(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key !== "Escape") return;

  const details = event.currentTarget;
  if (!details.open) return;

  event.preventDefault();
  details.open = false;
  details.querySelector("summary")?.focus();
}

specimenHandler(
  closeDropdownOnEscape,
  `(event) => {
  if (event.key !== "Escape" || !event.currentTarget.open) return;
  event.preventDefault();
  event.currentTarget.open = false;
  event.currentTarget.querySelector("summary")?.focus();
}`,
);

function LiveDropdown() {
  return (
    <Canvas className={`${SLOT} justify-content:start`}>
      <details className={ROOT} onKeyDown={closeDropdownOnEscape}>
        <summary className={`${TRIGGER} ${tone.outline}`}>Project actions</summary>
        <div className={`dropdown-content stack-column gap:1 ${PANEL}`}>
          <button className={ITEM} type="button">
            Rename project
          </button>
          <button className={ITEM} type="button">
            Duplicate
          </button>
          <button className={ITEM} type="button">
            View activity
          </button>
        </div>
      </details>
    </Canvas>
  );
}

const rows = [
  specimenRow("native popover panel", [
    {
      caption: "dropdown-panel · dropdown-panel--popover — Native light-dismiss and Escape. Example utilities place it at the viewport's logical start; this class does not anchor to a trigger.",
      node: (
        <>
          <button className={`${TRIGGER} ${tone.outline}`} popoverTarget="dropdown-popover-example" type="button">
            Open popover panel
          </button>
          <section aria-label="Popover panel" className={`dropdown-panel dropdown-panel--popover i-u:4@[.dropdown-panel&] i-s:4@[.dropdown-panel&] ${POPOVER_PANEL}`} id="dropdown-popover-example" popover="auto">
            <p className="m:0 p:2">Native popover visibility; consumer-owned placement.</p>
            <button className={ITEM} popoverTarget="dropdown-popover-example" popoverTargetAction="hide" type="button">
              Close popover panel
            </button>
          </section>
        </>
      ),
    },
  ]),
  specimenRow("runtime visibility", [{ caption: "dropdown-panel · dropdown-panel--floating — Reads hidden without imposing fixed/absolute positioning. This example supplies state, Escape and focus return, and stays in normal flow.", node: <FloatingPanel /> }]),
  specimenRow("live", [
    {
      caption: "dropdown · dropdown-content — native disclosure with Escape dismissal",
      node: <LiveDropdown />,
    },
  ]),
  specimenRow("placement", [
    {
      caption: "dropdown--end · dropdown--top — logical placement modifiers",
      node: (
        <>
          <Canvas className={`${SLOT} justify-content:start`}>
            <details className={ROOT} onKeyDown={closeDropdownOnEscape} open>
              <summary className={`${TRIGGER} ${tone.outline} w:100%`}>default</summary>
              <div className={`dropdown-content ${PANEL}`}>
                <button className={ITEM} type="button">
                  Anchored to the start edge
                </button>
              </div>
            </details>
          </Canvas>
          <Canvas className={`${SLOT} justify-content:start`}>
            <details className={`${ROOT} dropdown--end`} onKeyDown={closeDropdownOnEscape} open>
              <summary className={`${TRIGGER} ${tone.outline} w:100%`}>dropdown--end</summary>
              <div className={`dropdown-content ${PANEL}`}>
                <button className={ITEM} type="button">
                  Anchored to the end edge
                </button>
              </div>
            </details>
          </Canvas>
          <Canvas className={`${SLOT} justify-content:end`}>
            <details className={`${ROOT} dropdown--top`} onKeyDown={closeDropdownOnEscape} open>
              <summary className={`${TRIGGER} ${tone.outline} w:100%`}>dropdown--top</summary>
              <div className={`dropdown-content ${PANEL}`}>
                <button className={ITEM} type="button">
                  Above, with the margin moved to the block end
                </button>
              </div>
            </details>
          </Canvas>
        </>
      ),
    },
  ]),
  specimenRow("dropdown-content", [
    {
      caption: "dropdown-content max-h:[8rem] — contained panel scrolling",
      node: (
        <Canvas className={`${SLOT} justify-content:start`}>
          <details className={ROOT} onKeyDown={closeDropdownOnEscape} open>
            <summary className={`${TRIGGER} ${tone.outline}`}>Choose a branch</summary>
            <div className={`dropdown-content stack-column gap:1 ${PANEL} max-h:[8rem]`}>
              {["master", "release/1.4", "feat/tooltip", "feat/toast", "fix/rtl-flip", "chore/deps"].map((branch) => (
                <button className={ITEM} key={branch} type="button">
                  {branch}
                </button>
              ))}
            </div>
          </details>
        </Canvas>
      ),
    },
  ]),
  specimenRow("dropdown-panel", [
    {
      caption: "dropdown-panel — placement-free surface for runtime positioners",
      node: (
        <div className={`dropdown-panel stack-column gap:1 ${PANEL}`}>
          <button className={ITEM} type="button">
            Portalled panel
          </button>
          <button className={ITEM} type="button">
            Runtime positioned
          </button>
        </div>
      ),
    },
  ]),
  specimenRow("the defaults", [
    {
      caption: "dropdown-content defaults to start-aligned below the trigger",
      node: (
        <Canvas className={`${SLOT} justify-content:start`}>
          <details className={ROOT} onKeyDown={closeDropdownOnEscape} open>
            <summary className={`${TRIGGER} ${tone.outline}`}>Bare</summary>
            <div className={`dropdown-content ${PANEL}`}>
              <button className={ITEM} type="button">
                Start-aligned, below, 0.25rem clear
              </button>
            </div>
          </details>
        </Canvas>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--dropdown", rows, ["dropdown-panel-dropdown-panel-popover", null, null, "dropdown-end-dropdown-top", "dropdown-content-max-h-8rem", "dropdown-panel", "dropdown-content-defaults-to-start-aligned-below-the-trigger"], learningRules, "dropdown"),
});

export const Dropdown = meta.story({ name: "dropdown" });
