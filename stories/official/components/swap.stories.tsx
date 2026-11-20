import { specimenRow } from "@teacss/storybooks";
import { MenuIcon, XIcon } from "lucide-react";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./swap.usage.json";

const SURFACE = "border-width:1 border-color:neutral-500 rd:4x p:3 bg-color:neutral-100 text-color:neutral-950";

function ActiveSwap() {
  const [active, setActive] = useState(false);

  return (
    <div className="stack-row flex-wrap:wrap gap:4">
      <span aria-hidden="true" className={`swap swap--rotate ${active ? "swap--active" : ""} ${SURFACE}`}>
        <MenuIcon aria-hidden="true" className="swap-off w:6 h:6" />
        <XIcon aria-hidden="true" className="swap-on w:6 h:6" />
      </span>
      <button aria-pressed={active} className={`btn btn--outline`} onClick={() => setActive(!active)} type="button">
        Toggle the class
      </button>
    </div>
  );
}

const BOX = "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z";
const FACES = [
  ["swap-off", BOX],
  ["swap-on", `${BOX}M8 12l3 3 5-6`],
  ["swap-indeterminate", `${BOX}M8 12h8`],
] as const;

// HTML has no indeterminate attribute; a select-all script sets the property.
function SelectAll({ id, checked, mixed, count }: { id: string; checked?: boolean; mixed?: boolean; count: number }) {
  return (
    <div className="stack-wrap gap:3">
      <label className="field-row text-color:neutral-950">
        <span className="swap text-color:primary-900">
          <input
            aria-describedby={id}
            defaultChecked={checked}
            ref={(input) => {
              if (input && mixed) input.indeterminate = true;
            }}
            type="checkbox"
          />
          {FACES.map(([face, path]) => (
            <svg aria-hidden="true" className={`${face} w:5 h:5`} key={face} viewBox="0 0 24 24">
              <path d={path} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
            </svg>
          ))}
        </span>
        Select all files
      </label>
      <span className="label-2x text-color:neutral-900" id={id}>
        {count} of 12 selected
      </span>
    </div>
  );
}

const rows = [
  specimenRow("swap", [
    {
      caption: "swap · swap-on · swap-off — A checkbox with stable overlaid faces",
      node: (
        <label className={`swap ${SURFACE} font-size:3x font-weight:5x`}>
          <input aria-label="Subscribed" type="checkbox" />
          <span aria-hidden="true" className="swap-off">
            Subscribe
          </span>
          <span aria-hidden="true" className="swap-on">
            Subscribed
          </span>
        </label>
      ),
    },
    {
      caption: "swap inline — Aligns with surrounding text without changing line height",
      node: (
        <p className="prose-2x m:0 text-color:neutral-950 max-w:[26rem]">
          Notifications are{" "}
          <label className="swap font-weight:5x">
            <input aria-label="Notifications enabled" type="checkbox" />
            <span aria-hidden="true" className="swap-off">
              off
            </span>
            <span aria-hidden="true" className="swap-on">
              on
            </span>
          </label>{" "}
          for this workspace.
        </p>
      ),
    },
  ]),
  specimenRow("swap--rotate", [
    {
      caption: "swap--rotate — Rotates between faces and removes rotation for reduced motion",
      node: (
        <>
          <button aria-expanded="false" aria-label="Menu" className={`swap swap--rotate swap--active@aria-expanded ring@focus-visible ${SURFACE}`} type="button">
            <MenuIcon aria-hidden="true" className="swap-off w:6 h:6" />
            <XIcon aria-hidden="true" className="swap-on w:6 h:6" />
          </button>
          <button aria-expanded="true" aria-label="Menu" className={`swap swap--rotate swap--active@aria-expanded ring@focus-visible ${SURFACE}`} type="button">
            <MenuIcon aria-hidden="true" className="swap-off w:6 h:6" />
            <XIcon aria-hidden="true" className="swap-on w:6 h:6" />
          </button>
        </>
      ),
    },
  ]),
  specimenRow("swap--scale", [
    {
      caption: "swap--scale — Scales between faces and removes scaling for reduced motion",
      node: (
        <>
          <button aria-expanded="false" aria-label="Menu" className={`swap swap--scale swap--active@aria-expanded ring@focus-visible ${SURFACE}`} type="button">
            <MenuIcon aria-hidden="true" className="swap-off w:6 h:6" />
            <XIcon aria-hidden="true" className="swap-on w:6 h:6" />
          </button>
          <button aria-expanded="true" aria-label="Menu" className={`swap swap--scale swap--active@aria-expanded ring@focus-visible ${SURFACE}`} type="button">
            <MenuIcon aria-hidden="true" className="swap-off w:6 h:6" />
            <XIcon aria-hidden="true" className="swap-on w:6 h:6" />
          </button>
        </>
      ),
    },
  ]),
  specimenRow("swap-indeterminate", [
    {
      caption: "swap-indeterminate — the third face of a select-all checkbox: none, all, or some of the files selected",
      node: (
        <div className="stack-column gap:3">
          <SelectAll count={0} id="swap-all-none" />
          <SelectAll checked count={12} id="swap-all-every" />
          <SelectAll count={4} id="swap-all-some" mixed />
        </div>
      ),
    },
  ]),
  specimenRow("sort direction", [
    {
      caption: "A sort-direction button: the accessible name states the order, and swap--active shows the other face",
      node: (
        <div className="stack-wrap gap:3">
          <button aria-label="Sort: oldest first" className={`swap ring@focus-visible ${SURFACE} font-size:3x font-weight:5x`} type="button">
            <span aria-hidden="true" className="swap-off">
              Oldest first
            </span>
            <span aria-hidden="true" className="swap-on">
              Newest first
            </span>
          </button>
          <button aria-label="Sort: newest first" className={`swap swap--active ring@focus-visible ${SURFACE} font-size:3x font-weight:5x`} type="button">
            <span aria-hidden="true" className="swap-off">
              Oldest first
            </span>
            <span aria-hidden="true" className="swap-on">
              Newest first
            </span>
          </button>
        </div>
      ),
    },
  ]),
  specimenRow("swap--active", [
    {
      caption: "swap--active — A class-controlled state with a separate toggle button",
      node: <ActiveSwap />,
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--swap", rows, ["swap-swap-on-swap-off", "swap-inline", "swap-rotate", "swap-scale", null, null, null], usage, "swap"),
});

export const Swap = meta.story({ name: "swap" });
