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
          <li className="toast-motion" data-state={shown ? "open" : undefined}>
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
      caption: "toast · toast-list · toast-motion — A stable live region announces a notification whose dismiss action stays outside it",
      node: <LiveToast />,
    },
  ]),
  specimenRow("block placement", [
    {
      caption: "toast--top · toast--middle · toast--bottom — Block-axis placement within the viewport",
      node: (
        <>
          <div className={VIEWPORT}>
            <div className="toast toast--top pos:absolute">
              <span className={CHIP}>toast--top</span>
            </div>
          </div>
          <div className={VIEWPORT}>
            <div className="toast toast--middle pos:absolute">
              <span className={CHIP}>toast--middle</span>
            </div>
          </div>
          <div className={VIEWPORT}>
            <div className="toast toast--bottom pos:absolute">
              <span className={CHIP}>toast--bottom</span>
            </div>
          </div>
        </>
      ),
    },
  ]),
  specimenRow("inline placement", [
    {
      caption: "align-items:start · align-items:center · default end — Inline-axis placement uses ordinary utilities",
      node: (
        <>
          <div className={VIEWPORT}>
            <div className="toast pos:absolute align-items:start">
              <span className={CHIP}>start</span>
            </div>
          </div>
          <div className={VIEWPORT}>
            <div className="toast pos:absolute align-items:center">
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
          <div className="toast toast--bottom pos:absolute">
            <ul className="toast-list">
              <li className={`${CHIP} toast-motion`} data-state="open">
                Message sent
              </li>
              <li className={`${CHIP} toast-motion`} data-state="open">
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
