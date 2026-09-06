import { Canvas, specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import type { KeyboardEvent } from "react";
import preview from "#.storybook/preview";

const PANEL = "bg-color:$color-popover text-color:$color-popover-foreground border-color:$color-border max-inline-size:100%";
const SLOT = "flex-direction:column w:[17rem] h:[14rem]";
const ITEM = "btn w:100% min-inline-size:0 white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm text-align:start justify-content:start border-color:transparent text-color:$color-popover-foreground";

function closeDropdownOnEscape(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key !== "Escape") return;

  const details = event.currentTarget;
  if (!details.open) return;

  event.preventDefault();
  details.open = false;
  details.querySelector("summary")?.focus();
}

function LiveDropdown() {
  return (
    <Canvas className={`${SLOT} justify-content:start`}>
      <details className="dropdown" onKeyDown={closeDropdownOnEscape}>
        <summary className={`btn ${tone.outline}`}>Project actions</summary>
        <div className={`dropdown-content vstack gap:1 ${PANEL}`}>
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
            <details className="dropdown" open>
              <summary className={`btn ${tone.outline} w:100%`}>default</summary>
              <div className={`dropdown-content ${PANEL}`}>
                <button className={ITEM} type="button">
                  Anchored to the start edge
                </button>
              </div>
            </details>
          </Canvas>
          <Canvas className={`${SLOT} justify-content:start`}>
            <details className="dropdown dropdown--end" open>
              <summary className={`btn ${tone.outline} w:100%`}>dropdown--end</summary>
              <div className={`dropdown-content ${PANEL}`}>
                <button className={ITEM} type="button">
                  Anchored to the end edge
                </button>
              </div>
            </details>
          </Canvas>
          <Canvas className={`${SLOT} justify-content:end`}>
            <details className="dropdown dropdown--top" open>
              <summary className={`btn ${tone.outline} w:100%`}>dropdown--top</summary>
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
          <details className="dropdown" open>
            <summary className={`btn ${tone.outline}`}>Choose a branch</summary>
            <div className={`dropdown-content vstack gap:1 ${PANEL} max-h:[8rem]`}>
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
        <div className={`dropdown-panel vstack gap:1 ${PANEL}`}>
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
          <details className="dropdown" open>
            <summary className={`btn ${tone.outline}`}>Bare</summary>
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
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Dropdown = meta.story({ name: "dropdown" });
