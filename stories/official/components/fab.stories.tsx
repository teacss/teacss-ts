import { specimenHandler, specimenRow, tone } from "@teacss/storybooks";
import { PencilIcon, PlusIcon, XIcon } from "lucide-react";
import type { FocusEvent } from "react";
import { useId, useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-fab.json";

const FRAME = "pos:relative overflow:hidden rd:$radius-6x border-width:1 border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 p:4";
const ACTION = "btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm";

function LiveFab() {
  const actionsId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(false);
  const close = () => {
    setShown(false);
    trigger.current?.focus();
  };

  return (
    <>
      <button aria-controls={actionsId} aria-expanded={shown} className={`${ACTION} ${tone.card}`} onClick={() => setShown((visible) => !visible)} ref={trigger} type="button">
        {shown ? "Hide quick actions" : "Show quick actions"}
      </button>
      <fieldset
        className="fab m:0 p:0 border-width:0 min-inline-size:0"
        hidden={!shown}
        id={actionsId}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          close();
        }}
      >
        <legend className="sr-only">Quick actions</legend>
        <button aria-label="Create item" className={`btn aspect-ratio:square p-x:0 rd:9999px ${tone.solid}`} type="button">
          <PlusIcon />
        </button>
        <button aria-label="Edit" className={`btn aspect-ratio:square p-x:0 rd:9999px ${tone.card}`} type="button">
          <PencilIcon />
        </button>
        <button aria-label="Close quick actions" className={`btn aspect-ratio:square p-x:0 rd:9999px ${tone.card}`} onClick={close} type="button">
          <XIcon />
        </button>
      </fieldset>
    </>
  );
}

const rows = [
  specimenRow("live", [
    {
      caption: "fab — fixed quick actions with trigger state and focus restoration",
      node: <LiveFab />,
    },
  ]),
  specimenRow("re-parented", [
    {
      caption: "fab pos:absolute — reparented into a positioned frame",
      node: (
        <div className={`${FRAME} w:[18rem] h:[13rem]`}>
          <div className="fab pos:absolute">
            <button aria-label="New item" className={`btn aspect-ratio:square p-x:0 rd:9999px ${tone.solid}`} type="button">
              <PlusIcon />
            </button>
            <button aria-label="Edit" className={`btn aspect-ratio:square p-x:0 rd:9999px ${tone.card}`} type="button">
              <PencilIcon />
            </button>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("hidden", [
    {
      caption: "fab hidden — the native hidden state paints no overlay",
      node: (
        <div className={`${FRAME} w:[18rem] min-h:[8rem]`}>
          <div className="fab pos:absolute" hidden>
            <button aria-label="Hidden example action" className={`btn aspect-ratio:square p-x:0 rd:9999px ${tone.solid}`} type="button">
              <PlusIcon />
            </button>
          </div>
          <span className="text-caption">The hidden FAB paints no overlay.</span>
        </div>
      ),
    },
  ]),
  specimenRow("pointer-events", [
    {
      caption: "pointer events pass through the action stack gaps; focus the diagram and use arrow keys to inspect it on narrow screens",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the labelled positioning diagram needs native keyboard scrolling.
        <section aria-label="FAB pointer interaction diagram" className="scroll-x w:100% max-w:100% container-type:inline-size look-ring@focus-visible" tabIndex={0}>
          <div className={`${FRAME} w:[22rem] min-w:[22rem] h:[13rem]`}>
            <p className="m:0">Drag across this text, including the strip to the left of the round button. The column covers it, the gap between the actions covers it, and neither takes the pointer.</p>
            <div className="fab pos:absolute">
              <button aria-label="New item" className={`btn aspect-ratio:square p-x:0 rd:9999px ${tone.solid}`} type="button">
                <PlusIcon />
              </button>
              <button
                className={`${ACTION} max-w:100cqi ${tone.card}`}
                onFocus={specimenHandler((event: FocusEvent<HTMLButtonElement>) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" }), '(event) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })')}
                type="button"
              >
                <PencilIcon />
                Edit draft
              </button>
            </div>
          </div>
        </section>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--fab", rows, [null, "fab-pos-absolute", "fab-hidden", "pointer-events-pass-through-the-action-stack-gaps-focus-the-diagram-and-use-arro"], learningRules, "fab"),
});

export const Fab = meta.story({ name: "fab" });
