import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { PencilIcon, PlusIcon, XIcon } from "lucide-react";
import { useId, useRef, useState } from "react";
import preview from "#.storybook/preview";

const FRAME = "pos:relative overflow:hidden rd:$radius-xl border-width:1 border-color:$color-border bg-color:$color-background text-color:$color-foreground p:4";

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
      <button aria-controls={actionsId} aria-expanded={shown} className={`btn ${tone.card}`} onClick={() => setShown((visible) => !visible)} ref={trigger} type="button">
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
        <div className={`${FRAME} w:[18rem] h:[8rem]`}>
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
      caption: "pointer events pass through the action stack gaps",
      node: (
        <div className={`${FRAME} w:[22rem] h:[13rem]`}>
          <p className="m:0">Drag across this text, including the strip to the left of the round button. The column covers it, the gap between the actions covers it, and neither takes the pointer.</p>
          <div className="fab pos:absolute">
            <button aria-label="New item" className={`btn aspect-ratio:square p-x:0 rd:9999px ${tone.solid}`} type="button">
              <PlusIcon />
            </button>
            <button className={`btn ${tone.card}`} type="button">
              <PencilIcon />
              Edit draft
            </button>
          </div>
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

export const Fab = meta.story({ name: "fab" });
