import { specimenRow } from "@teacss/storybooks";
import { MenuIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./swap.usage.json";

const SURFACE = "border-width:1 border-color:neutral-500 rd:4x p:3 bg-color:neutral-100 text-color:neutral-950";
type Tri = "off" | "on" | "mixed";
const STATE_LABELS: Record<Tri, string> = { off: "Unsorted", on: "Ascending", mixed: "Descending" };

function TriStateSwap() {
  const ref = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<Tri>("off");

  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    input.checked = state === "on";
    input.indeterminate = state === "mixed";
  }, [state]);

  return (
    <div className="stack-row flex-wrap:wrap gap:4">
      <label className={`swap ${SURFACE} font-size:3x font-weight:5x`}>
        <input aria-label={`Sort direction: ${STATE_LABELS[state]}`} onChange={(event) => setState(event.currentTarget.checked ? "on" : "off")} ref={ref} type="checkbox" />
        <span aria-hidden="true" className="swap-off">
          Unsorted
        </span>
        <span aria-hidden="true" className="swap-on">
          Ascending
        </span>
        <span aria-hidden="true" className="swap-indeterminate">
          Descending
        </span>
      </label>
      <fieldset className="stack-row flex-wrap:wrap gap:1 border-width:0 m:0 p:0">
        <legend className="sr-only">Set sort direction</legend>
        {(["off", "on", "mixed"] as const).map((option) => (
          <button aria-pressed={state === option} className={`btn btn--outline`} key={option} onClick={() => setState(option)} type="button">
            {STATE_LABELS[option]}
          </button>
        ))}
      </fieldset>
    </div>
  );
}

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
      caption: "swap-indeterminate — A third face for the mixed checkbox state",
      node: <TriStateSwap />,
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
  ...officialStory("official-components--swap", rows, ["swap-swap-on-swap-off", "swap-inline", "swap-rotate", "swap-scale", null, null], usage, "swap"),
});

export const Swap = meta.story({ name: "swap" });
