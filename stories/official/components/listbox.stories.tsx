import { specimenRow, tone } from "@teacss/storybooks";
import { type KeyboardEvent as ReactKeyboardEvent, useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-listbox.json";

const OPTIONS = ["Production", "Preview", "Development"] as const;
const PANEL = "border-width:1 border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 rd:$radius-5x w:[14rem] max-h:32";
const SELECTED = "bg-color:neutral-200 text-color:primary-900 font-weight:5x";

function ListboxDemo() {
  const [activeIndex, setActiveIndex] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  const moveFocus = (nextIndex: number) => {
    const wrappedIndex = (nextIndex + OPTIONS.length) % OPTIONS.length;
    setActiveIndex(wrappedIndex);
    root.current?.querySelectorAll<HTMLButtonElement>("[role=option]")[wrappedIndex]?.focus();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown") moveFocus(activeIndex + 1);
    else if (event.key === "ArrowUp") moveFocus(activeIndex - 1);
    else if (event.key === "Home") moveFocus(0);
    else if (event.key === "End") moveFocus(OPTIONS.length - 1);
    else return;
    event.preventDefault();
  };

  return (
    <div aria-label="Environment" className={`listbox ${PANEL}`} onKeyDown={onKeyDown} ref={root} role="listbox">
      <div className="listbox-group" role="presentation">
        {OPTIONS.map((option, index) => (
          <button aria-selected={activeIndex === index} className={`listbox-option ${activeIndex === index ? SELECTED : tone.text}`} key={option} onClick={() => setActiveIndex(index)} onFocus={() => setActiveIndex(index)} role="option" tabIndex={activeIndex === index ? 0 : -1} type="button">
            {option}
          </button>
        ))}
      </div>
      <div className={`listbox-empty ${tone.muted}`} hidden role="presentation">
        No results
      </div>
    </div>
  );
}

const rows = [
  specimenRow("listbox", [
    {
      caption: "listbox · listbox-group · listbox-option · listbox-empty — a scroll-safe selection list with roving focus",
      node: <ListboxDemo />,
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--listbox", rows, [null], learningRules, "listbox"),
});

export const Listbox = meta.story({ name: "listbox" });
