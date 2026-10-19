import { blockActivation, specimenRow, tone } from "@teacss/storybooks";
import { type KeyboardEvent as ReactKeyboardEvent, useId, useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-tabs.json";

const ACTIVE = "text-color:neutral-950 bg-color:neutral-300 font-weight:6x border-color:transparent border-color:currentColor@forced-colors";
const PANEL = "border-width:1 border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 m-t:3 overflow-wrap:anywhere p:2@!sm";
const LIST = "tab-list border-width:1 border-color:neutral-500";
const STATE_TAB = "max-w:100% white-space:normal overflow-wrap:anywhere";

interface TabPane {
  body: string;
  id: string;
  label: string;
}

interface TabsDemoProps {
  label: string;
  panes: readonly TabPane[];
  vertical?: boolean;
}

const WORKSPACE_PANES = [
  { id: "overview", label: "Overview", body: "Review workspace activity and recent changes." },
  { id: "activity", label: "Activity", body: "Track updates from your team." },
  { id: "settings", label: "Settings", body: "Manage workspace preferences and access." },
] as const;

const PROFILE_PANES = [
  { id: "profile", label: "Profile", body: "Update your public profile." },
  { id: "security", label: "Security", body: "Review sign-in and recovery settings." },
] as const;

// Arrow keys follow writing direction: ArrowLeft advances in RTL.
function TabsDemo({ label, panes, vertical = false }: TabsDemoProps) {
  const [active, setActive] = useState(panes[0]?.id ?? "");
  const base = useId();
  const list = useRef<HTMLDivElement>(null);

  if (panes.length === 0) return null;

  const select = (index: number) => {
    const next = panes[(index + panes.length) % panes.length];
    if (!next) return;
    setActive(next.id);
    const trigger = list.current?.querySelector<HTMLButtonElement>(`#${CSS.escape(`${base}-${next.id}-tab`)}`);
    trigger?.focus();
    trigger?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const activeIndex = panes.findIndex((pane) => pane.id === active);
    const nextKey = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const previousKey = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    if (event.key === nextKey) select(activeIndex + 1);
    else if (event.key === previousKey) select(activeIndex - 1);
    else if (event.key === "Home") select(0);
    else if (event.key === "End") select(panes.length - 1);
    else return;
    event.preventDefault();
  };

  return (
    <div className="tab-group w:[28rem] max-w:100%">
      <div aria-label={label} aria-orientation={vertical ? "vertical" : undefined} className={`${LIST} ${vertical ? "tab-list--vertical" : ""}`} onKeyDown={onKeyDown} ref={list} role="tablist">
        {panes.map((pane) => (
          <button aria-controls={`${base}-${pane.id}-panel`} aria-selected={active === pane.id} className={`tab ${active === pane.id ? ACTIVE : tone.muted}`} id={`${base}-${pane.id}-tab`} key={pane.id} onClick={() => setActive(pane.id)} role="tab" tabIndex={active === pane.id ? 0 : -1} type="button">
            {pane.label}
          </button>
        ))}
      </div>
      {panes.map((pane) => (
        <div aria-labelledby={`${base}-${pane.id}-tab`} className={`tab-content ${PANEL}`} hidden={active !== pane.id} id={`${base}-${pane.id}-panel`} key={pane.id} role="tabpanel" tabIndex={active === pane.id ? 0 : -1}>
          {pane.body}
        </div>
      ))}
    </div>
  );
}

const rows = [
  specimenRow("tab-group", [
    {
      caption: "tab-group · tab-list · tab · tab-content — Selection, focus and panels share one state",
      node: <TabsDemo label="Workspace sections" panes={WORKSPACE_PANES} />,
    },
  ]),
  specimenRow("tab-list--vertical", [
    {
      caption: "tab-list--vertical — Up, Down, Home and End follow the declared orientation",
      node: <TabsDemo label="Profile sections" panes={PROFILE_PANES} vertical />,
    },
  ]),
  specimenRow("state", [
    {
      caption: "disabled · aria-disabled — Native and consumer-controlled disabled tabs",
      node: (
        <div className="tab-group">
          <div aria-label="Availability" className="tab-list flex-wrap:wrap" role="tablist">
            <button aria-controls="tabs-state-active-panel" aria-selected="true" className={`tab ${STATE_TAB} ${ACTIVE}`} id="tabs-state-active-tab" role="tab" type="button">
              Active
            </button>
            <button aria-controls="tabs-state-native-panel" aria-selected="false" className={`tab ${STATE_TAB} ${tone.muted}`} disabled id="tabs-state-native-tab" role="tab" tabIndex={-1} type="button">
              Disabled
            </button>
            <button aria-controls="tabs-state-aria-panel" aria-disabled="true" aria-selected="false" className={`tab ${STATE_TAB} ${tone.muted}`} id="tabs-state-aria-tab" onClick={blockActivation} role="tab" tabIndex={-1} type="button">
              Aria-disabled
            </button>
          </div>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: A panel without an initial focusable child must receive focus. */}
          <div aria-labelledby="tabs-state-active-tab" className={`tab-content ${PANEL}`} id="tabs-state-active-panel" role="tabpanel" tabIndex={0}>
            Active panel
          </div>
          <div aria-labelledby="tabs-state-native-tab" hidden id="tabs-state-native-panel" role="tabpanel">
            Disabled panel
          </div>
          <div aria-labelledby="tabs-state-aria-tab" hidden id="tabs-state-aria-panel" role="tabpanel">
            Aria-disabled panel
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("compact", [
    {
      caption: "compact — 24px tabs for panel headers",
      node: (
        <div aria-label="Compact view" className="tab-list" role="tablist">
          <button aria-selected="true" className={`tab compact ${ACTIVE}`} role="tab" type="button">
            Table
          </button>
          <button aria-selected="false" className={`tab compact ${tone.muted}`} role="tab" tabIndex={-1} type="button">
            Chart
          </button>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--tabs", rows, [null, null, "disabled-aria-disabled", "compact"], learningRules, "tabs"),
});

export const Tabs = meta.story({ name: "tabs" });
