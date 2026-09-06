import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { ArrowUpIcon } from "lucide-react";
import preview from "#.storybook/preview";

const CAP = "border-color:$color-border bg-color:$color-muted text-color:$color-foreground";

const rows = [
  specimenRow("kbd", [
    {
      caption: "kbd — compact single-key and named-key caps",
      node: (
        <>
          <kbd className={`kbd ${CAP}`}>K</kbd>
          <kbd className={`kbd ${CAP}`}>⌘</kbd>
          <kbd className={`kbd ${CAP}`}>esc</kbd>
          <kbd className={`kbd ${CAP}`}>backspace</kbd>
        </>
      ),
    },
  ]),
  specimenRow("kbd-group", [
    {
      caption: "kbd-group — inline keyboard chord with a sized icon",
      node: (
        <span className="kbd-group">
          <kbd className={`kbd ${CAP}`}>
            <ArrowUpIcon />
            Shift
          </kbd>
          <kbd className={`kbd ${CAP}`}>P</kbd>
        </span>
      ),
    },
  ]),
  specimenRow("the cap", [
    {
      caption: "consumer-owned surface tone",
      node: (
        <>
          <kbd className={`kbd ${CAP}`}>⇧</kbd>
          <span className={tone.muted}>+</span>
          <kbd className={`kbd ${CAP}`}>⌥</kbd>
          <span className={tone.muted}>+</span>
          <kbd className={`kbd ${CAP}`}>⌃</kbd>
        </>
      ),
    },
    {
      caption: "native kbd font with component-owned metrics",
      node: (
        <>
          <kbd className={`kbd ${CAP}`}>▲</kbd>
          <kbd className={`kbd ${CAP}`}>▼</kbd>
          <kbd className={`kbd ${CAP}`}>◀</kbd>
          <kbd className={`kbd ${CAP}`}>▶</kbd>
        </>
      ),
    },
  ]),
  specimenRow("in a sentence", [
    {
      caption: "inline alignment and unbroken key names",
      node: (
        <p className={`m:0 max-w:[26rem] ${tone.muted}`}>
          Press <kbd className={`kbd ${CAP}`}>⌘</kbd> <kbd className={`kbd ${CAP}`}>K</kbd> to open the command palette, or <kbd className={`kbd ${CAP}`}>page up</kbd> to jump a screen. The line box does not grow to accommodate them.
        </p>
      ),
    },
  ]),
  specimenRow("in a row", [
    {
      caption: "fixed key caps beside a truncating label",
      node: (
        <div className="hstack gap:2 w:[16rem] max-w:100% border-width:1 border-color:$color-border rd:$radius-md p:3">
          <span className="text-caption flex:1 min-w:0 truncate">Duplicate this deployment</span>
          <kbd className={`kbd ${CAP}`}>⌘</kbd>
          <kbd className={`kbd ${CAP}`}>D</kbd>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Kbd = meta.story({ name: "kbd" });
