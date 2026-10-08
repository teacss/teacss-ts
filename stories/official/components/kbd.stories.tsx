import { specimenRow, tone } from "@teacss/storybooks";
import { ArrowUpIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-kbd.json";

const CAP = "border-color:neutral-500 bg-color:neutral-150 text-color:neutral-950";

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
      caption: "Fixed key caps stay together; the complete action label wraps when space is tight.",
      node: (
        <div className="stack-row flex-wrap:wrap gap:2 w:[16rem] max-w:100% border-width:1 border-color:neutral-500 rd:$radius-4x p:3">
          <span className="text-caption flex:[1_1_12ch] min-w:0 overflow-wrap:anywhere">Duplicate this deployment</span>
          <span className="kbd-group">
            <kbd className={`kbd ${CAP}`}>⌘</kbd>
            <kbd className={`kbd ${CAP}`}>D</kbd>
          </span>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--kbd", rows, ["kbd", "kbd-group", "consumer-owned-surface-tone", "native-kbd-font-with-component-owned-metrics", "inline-alignment-and-unbroken-key-names", "fixed-key-caps-stay-together-the-complete-action-label-wraps-when-space-is-tight"], learningRules, "kbd"),
});

export const Kbd = meta.story({ name: "kbd" });
