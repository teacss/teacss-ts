import { blockActivation, specimenRow, tone } from "@teacss/storybooks";
import { HouseIcon, InboxIcon, SettingsIcon } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./dock.usage.json";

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
      <section aria-label="Dock page content" className="scroll-y ring-inset@focus-visible h:100%" ref={contentRef} tabIndex={0}>
        <p className="prose-2x m:0 p:4 m:0">Page content scrolls with space reserved for the bar; the bar stays at the bottom edge.</p>
      </section>
      <nav aria-label="Primary" className={`dock ${tone.text} border-t-width:1`} ref={dockRef}>
        <a aria-current="page" className="dock-item" href="#dock-home">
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
      caption: "dock-item · dock-label — equal-width links; the current page takes a primary fill and an underline from the recipe",
      node: (
        <nav aria-label="Dock anatomy" className={`dock ${tone.text} ${FLATTENED}`}>
          <a aria-current="page" className="dock-item" href="#dock-home">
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
      caption: "disabled · aria-disabled — unavailable button states with their reason linked by aria-describedby",
      node: (
        <div className="stack-column gap:2 w:[24rem] max-w:100%">
          <nav aria-label="Project tools" className={`dock ${tone.text} pos:static w:100% border-width:1 rd:4x`}>
            <button aria-describedby="dock-unavailable-reason" className={`dock-item ${tone.muted}`} disabled type="button">
              <HouseIcon />
              <span className="dock-label">Publish</span>
            </button>
            <button aria-describedby="dock-unavailable-reason" aria-disabled="true" className={`dock-item ${tone.muted}`} onClick={blockActivation} type="button">
              <InboxIcon />
              <span className="dock-label">Share</span>
            </button>
            <button className={`dock-item ${tone.muted}`} type="button">
              <SettingsIcon />
              <span className="dock-label">Preview</span>
            </button>
          </nav>
          <p className={`prose-2x m:0 ${tone.muted}`} id="dock-unavailable-reason">
            Publish and Share open after the review is approved.
          </p>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--dock", rows, [null, "dock-item-dock-label", "dock-label", "disabled-aria-disabled"], usage, "dock"),
});

export const Dock = meta.story({ name: "dock" });
