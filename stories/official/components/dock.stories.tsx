import { blockActivation, specimenRow, tone } from "@teacss/storybooks";
import { HouseIcon, InboxIcon, SettingsIcon } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-dock.json";

/** Reparents the fixed dock into a specimen frame. */
const FLATTENED = "pos:static w:[24rem] max-w:100% border-width:1 rd:4x";

function DockedDemo() {
  const dockRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const dock = dockRef.current;
    const content = contentRef.current;
    if (!dock || !content) return;
    // A fixed bar can grow with labels, font preferences and safe-area insets.
    const reserveDockSpace = () => {
      content.style.paddingBlockEnd = `${dock.getBoundingClientRect().height}px`;
    };
    reserveDockSpace();
    const observer = new ResizeObserver(reserveDockSpace);
    observer.observe(dock);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="pos:relative contain:layout overflow:hidden w:[20rem] max-w:100% h:[15rem] border-width:1 border-color:neutral-500 rd:4x bg-color:neutral-100 text-color:neutral-950">
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the named page specimen must remain keyboard-scrollable. */}
      <section aria-label="Dock page content" className="scroll-y look-ring-inset@focus-visible h:100%" ref={contentRef} tabIndex={0}>
        <p className="prose-2x m:0 p:4 m:0">Page content scrolls with space reserved for the bar; the bar stays at the bottom edge.</p>
      </section>
      <nav aria-label="Primary" className={`dock ${tone.text} border-t-width:1`} ref={dockRef}>
        <a aria-current="page" className={`dock-item dock-item--current@aria-[current=page] ${tone.accent}`} href="#dock-home">
          <HouseIcon />
          <span className="dock-label">Home</span>
        </a>
        <a className={`dock-item ${tone.muted}`} href="#dock-inbox">
          <InboxIcon />
          <span className="dock-label">Inbox</span>
        </a>
        <a className={`dock-item ${tone.muted}`} href="#dock-settings">
          <SettingsIcon />
          <span className="dock-label">Settings</span>
        </a>
      </nav>
    </div>
  );
}

const rows = [
  specimenRow("docked", [
    {
      caption: "dock — fixed bottom navigation with safe-area padding",
      node: <DockedDemo />,
    },
  ]),
  specimenRow("dock-item · dock-label", [
    {
      caption: "dock-item · dock-label — equal-width links; dock-item--current@aria-[current=page] marks the current page",
      node: (
        <nav aria-label="Dock anatomy" className={`dock ${tone.text} ${FLATTENED}`}>
          <a aria-current="page" className={`dock-item dock-item--current@aria-[current=page] ${tone.accent}`} href="#dock-home">
            <HouseIcon />
            <span className="dock-label">Home</span>
          </a>
          <a className={`dock-item ${tone.muted}`} href="#dock-inbox">
            <InboxIcon />
            <span className="dock-label">Inbox</span>
          </a>
          <a className={`dock-item ${tone.muted}`} href="#dock-settings">
            <SettingsIcon />
            <span className="dock-label">Settings</span>
          </a>
        </nav>
      ),
    },
    {
      caption: "dock-label — compact navigation text",
      node: <span className="dock-label text-color:neutral-900">Settings</span>,
    },
  ]),
  specimenRow("state", [
    {
      caption: "disabled · aria-disabled — unavailable button states",
      node: (
        <nav aria-label="Dock availability states" className={`dock ${tone.text} ${FLATTENED}`}>
          <button className={`dock-item ${tone.muted}`} disabled type="button">
            <HouseIcon />
            <span className="dock-label">Disabled</span>
          </button>
          <button aria-disabled="true" className={`dock-item ${tone.muted}`} onClick={blockActivation} type="button">
            <InboxIcon />
            <span className="dock-label">Aria-disabled</span>
          </button>
          <button className={`dock-item ${tone.muted}`} type="button">
            <SettingsIcon />
            <span className="dock-label">Enabled</span>
          </button>
        </nav>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--dock", rows, [null, "dock-item-dock-label", "dock-label", "disabled-aria-disabled"], learningRules, "dock"),
});

export const Dock = meta.story({ name: "dock" });
