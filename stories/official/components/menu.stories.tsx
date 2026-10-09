import { blockActivation, specimenRow, tone } from "@teacss/storybooks";
import { InboxIcon } from "lucide-react";
import { type KeyboardEvent as ReactKeyboardEvent, useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-menu.json";

const PANEL = "max-w:100% overflow-wrap:anywhere border-width:1 border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 rd:$radius-5x";
const ROW = "white-space:normal flex-wrap:wrap@!sm text-color:neutral-950";
const SELECTED = "white-space:normal flex-wrap:wrap@!sm bg-color:neutral-200 text-color:primary-900 font-weight:5x";
const CHECKBOX_ITEMS = ["Show archived", "Show drafts"] as const;

function useVerticalRovingFocus(selector: string, count: number) {
  const [activeIndex, setActiveIndex] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  const moveFocus = (nextIndex: number) => {
    const wrappedIndex = (nextIndex + count) % count;
    setActiveIndex(wrappedIndex);
    root.current?.querySelectorAll<HTMLButtonElement>(selector)[wrappedIndex]?.focus();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown") moveFocus(activeIndex + 1);
    else if (event.key === "ArrowUp") moveFocus(activeIndex - 1);
    else if (event.key === "Home") moveFocus(0);
    else if (event.key === "End") moveFocus(count - 1);
    else return;
    event.preventDefault();
  };

  return { activeIndex, onKeyDown, root, setActiveIndex };
}

function MenuCheckboxDemo() {
  const { activeIndex, onKeyDown, root, setActiveIndex } = useVerticalRovingFocus("[role=menuitemcheckbox]", CHECKBOX_ITEMS.length);
  const [checkedItems, setCheckedItems] = useState([true, false]);

  return (
    <div aria-label="Archive filters" className={`menu ${PANEL} w:[14rem]`} onKeyDown={onKeyDown} ref={root} role="menu">
      {CHECKBOX_ITEMS.map((label, index) => (
        <button
          aria-checked={checkedItems[index]}
          className={`menu-action ${checkedItems[index] ? SELECTED : ROW} p-s:7`}
          key={label}
          onClick={() => setCheckedItems((values) => values.map((isChecked, itemIndex) => (itemIndex === index ? !isChecked : isChecked)))}
          onFocus={() => setActiveIndex(index)}
          role="menuitemcheckbox"
          tabIndex={activeIndex === index ? 0 : -1}
          type="button"
        >
          <span aria-hidden="true" className="menu-indicator opacity:100@in-aria-[checked=true]">
            ✓
          </span>
          {label}
        </button>
      ))}
    </div>
  );
}

const rows = [
  specimenRow("menu", [
    {
      caption: "menu · menu-item · menu-action — vertical navigation with an explicit current page",
      node: (
        <ul className={`menu ${PANEL} w:[14rem]`}>
          <li className="menu-item">
            <a className={`menu-action ${ROW}`} href="#menu-inbox">
              <InboxIcon />
              Inbox
            </a>
          </li>
          <li className="menu-item">
            <a aria-current="page" className={`menu-action ${SELECTED}`} href="#menu-drafts">
              Drafts
            </a>
          </li>
          <li className="menu-item">
            <a className={`menu-action ${ROW}`} href="#menu-archive">
              Archive
            </a>
          </li>
        </ul>
      ),
    },
  ]),
  specimenRow("menu--horizontal", [
    {
      caption: "menu--horizontal — wrapping horizontal navigation",
      node: (
        <ul className={`menu menu--horizontal ${PANEL}`}>
          <li className="menu-item">
            <a aria-current="page" className={`menu-action ${SELECTED}`} href="#menu-overview">
              Overview
            </a>
          </li>
          <li className="menu-item">
            <a className={`menu-action ${ROW}`} href="#menu-activity">
              Activity
            </a>
          </li>
          <li className="menu-item">
            <a className={`menu-action ${ROW}`} href="#menu-settings">
              Settings
            </a>
          </li>
        </ul>
      ),
    },
  ]),
  specimenRow("sections", [
    {
      caption: "menu-label · menu-separator — labelled groups separated within one list",
      node: (
        <ul className={`menu ${PANEL} w:[14rem]`}>
          <li className={`menu-label ${tone.muted}`}>Workspace</li>
          <li className="menu-item">
            <a className={`menu-action ${ROW}`} href="#menu-general">
              General
            </a>
          </li>
          <li className="menu-item">
            <a className={`menu-action ${ROW}`} href="#menu-members">
              Members
            </a>
          </li>
          <li aria-hidden="true" className={`menu-separator ${tone.line}`} />
          <li className={`menu-label ${tone.muted}`}>Account</li>
          <li className="menu-item">
            <a className={`menu-action ${ROW}`} href="#menu-billing">
              Billing
            </a>
          </li>
        </ul>
      ),
    },
  ]),
  specimenRow("menu-submenu", [
    {
      caption: "menu-submenu — always-visible nested navigation",
      node: (
        <ul className={`menu ${PANEL} w:[14rem]`}>
          <li className="menu-item">
            <a className={`menu-action ${ROW}`} href="#menu-projects">
              Projects
            </a>
            <ul className={`menu-submenu ${tone.line}`}>
              <li className="menu-item">
                <a className={`menu-action ${ROW}`} href="#menu-teasim">
                  teasim
                </a>
              </li>
              <li className="menu-item">
                <a className={`menu-action ${ROW}`} href="#menu-astrosim">
                  astrosim
                </a>
              </li>
            </ul>
          </li>
          <li className="menu-item">
            <a className={`menu-action ${ROW}`} href="#menu-templates">
              Templates
            </a>
          </li>
        </ul>
      ),
    },
  ]),
  specimenRow("menu-shortcut", [
    {
      caption: "menu-shortcut — a non-interactive keyboard hint at the trailing edge",
      node: (
        <ul className={`menu ${PANEL} w:[16rem]`}>
          <li className="menu-item">
            <button className={`menu-action ${ROW}`} type="button">
              Search
              <span className={`menu-shortcut ${tone.muted}`}>⌘K</span>
            </button>
          </li>
          <li className="menu-item">
            <button className={`menu-action ${ROW}`} type="button">
              New document
              <span className={`menu-shortcut ${tone.muted}`}>⌘N</span>
            </button>
          </li>
        </ul>
      ),
    },
  ]),
  specimenRow("selection", [
    {
      caption: "menu-indicator — checked actions with roving focus",
      node: <MenuCheckboxDemo />,
    },
  ]),
  specimenRow("state", [
    {
      caption: "disabled · aria-disabled — unavailable native and discoverable disabled actions",
      node: (
        <ul className={`menu ${PANEL} w:[14rem]`}>
          <li className="menu-item">
            <button className={`menu-action ${ROW}`} disabled type="button">
              Move to trash
            </button>
          </li>
          <li className="menu-item">
            <button aria-disabled="true" className={`menu-action ${ROW}`} onClick={blockActivation} type="button">
              Transfer ownership
            </button>
          </li>
        </ul>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--menu", rows, ["menu-menu-item-menu-action", "menu-horizontal", "menu-label-menu-separator", "menu-submenu", "menu-shortcut", null, "disabled-aria-disabled"], learningRules, "menu"),
});

export const Menu = meta.story({ name: "menu" });
