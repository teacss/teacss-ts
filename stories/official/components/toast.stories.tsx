import { specimenRow, tone } from "@teacss/storybooks";
import { useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-toast.json";

const VIEWPORT = "pos:relative overflow:hidden w:[13rem] h:[10rem] rd:$radius-4x border-width:1 border-color:neutral-500 bg-color:neutral-100";
const CHIP = "rd:$radius-4x border-width:1 border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 text-caption p-y:1 p-x:2";
const TOAST_MESSAGE = "Message sent successfully.";

function LiveToast() {
  const [shown, setShown] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  const dismiss = () => {
    setShown(false);
    trigger.current?.focus();
  };

  return (
    <>
      <button className={`btn ${tone.outline}`} onClick={() => setShown(true)} ref={trigger} type="button">
        Show notification
      </button>
      <span className="sr-only" role="status">
        {shown ? TOAST_MESSAGE : ""}
      </span>
      <div className="toast" hidden={!shown}>
        <ul className="toast-list">
          <li className="toast-motion toast--shown@data-[state=open] look-faded-down@data-[state=open]@starting" data-state={shown ? "open" : undefined}>
            <div className={`alert ${tone.card}`}>
              <span aria-hidden="true">{TOAST_MESSAGE}</span>
              <button className={`btn ${tone.outline}`} onClick={dismiss} type="button">
                Dismiss
              </button>
            </div>
          </li>
        </ul>
      </div>
    </>
  );
}

const rows = [
  specimenRow("live", [
    {
      caption: "toast · toast-list · toast-motion · toast--shown — the consumer attaches toast--shown and look-faded-down@…@starting to its own open attribute; a stable live region announces the notification",
      node: <LiveToast />,
    },
  ]),
  specimenRow("block placement", [
    {
      caption: "toast — bottom by default; place it with inset utilities, e.g. i-t:[max(1rem,env(safe-area-inset-top))] i-b:auto for the top edge",
      node: (
        <>
          <div className={VIEWPORT}>
            <div className="toast i-t:[max(1rem,env(safe-area-inset-top))] i-b:auto pos:absolute">
              <span className={CHIP}>top</span>
            </div>
          </div>
          <div className={VIEWPORT}>
            <div className="toast i-t:0 i-b:0 juc:center pos:absolute">
              <span className={CHIP}>middle</span>
            </div>
          </div>
          <div className={VIEWPORT}>
            <div className="toast pos:absolute">
              <span className={CHIP}>bottom (default)</span>
            </div>
          </div>
        </>
      ),
    },
  ]),
  specimenRow("inline placement", [
    {
      caption: "ali:start · ali:center · default end — Inline-axis placement uses ordinary utilities",
      node: (
        <>
          <div className={VIEWPORT}>
            <div className="toast pos:absolute ali:start">
              <span className={CHIP}>start</span>
            </div>
          </div>
          <div className={VIEWPORT}>
            <div className="toast pos:absolute ali:center">
              <span className={CHIP}>center</span>
            </div>
          </div>
          <div className={VIEWPORT}>
            <div className="toast pos:absolute">
              <span className={CHIP}>end (default)</span>
            </div>
          </div>
        </>
      ),
    },
  ]),
  specimenRow("stacking", [
    {
      caption: "toast-list — Multiple notifications in a viewport-capped scrolling list",
      node: (
        <div className={VIEWPORT}>
          <div className="toast pos:absolute">
            <ul className="toast-list">
              <li className={`${CHIP} toast-motion toast--shown@data-[state=open] look-faded-down@data-[state=open]@starting`} data-state="open">
                Message sent
              </li>
              <li className={`${CHIP} toast-motion toast--shown@data-[state=open] look-faded-down@data-[state=open]@starting`} data-state="open">
                New mail arrived
              </li>
            </ul>
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--toast", rows, [null, "toast-top-toast-middle-toast-bottom", "align-items-start-align-items-center-default-end", "toast-list"], learningRules, "toast"),
});

export const Toast = meta.story({ name: "toast" });
