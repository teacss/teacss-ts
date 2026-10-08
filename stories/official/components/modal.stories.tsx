import { specimenRow, tone } from "@teacss/storybooks";
import { useRef } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-modal.json";

const SURFACE = "border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950";
const ACTION = "btn white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm p-y:2 max-w:100%";

const FLATTENED = "pos:static d:grid i:auto m:0 w:100% max-h:none";

function LiveModal() {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button className="btn border-color:neutral-500" onClick={() => ref.current?.showModal()} ref={trigger} type="button">
        Open dialog
      </button>
      <dialog
        aria-labelledby="modal-demo-title"
        className={`modal modal--motion modal--backdrop-motion ${SURFACE}`}
        onClose={(event) => {
          if (!event.currentTarget.open && (document.activeElement === document.body || event.currentTarget.contains(document.activeElement))) trigger.current?.focus();
        }}
        ref={ref}
      >
        <div className="modal-header">
          <h2 className="modal-title" id="modal-demo-title">
            Delete workspace
          </h2>
          <p className={`text-description ${tone.text}`}>This cannot be undone. Everything in the workspace goes with it.</p>
        </div>
        <form method="dialog" className="stack-column gap:8">
          <div className="modal-body field">
            <label className="field-label" htmlFor="workspace-name">
              Workspace name
            </label>
            <input aria-describedby="workspace-name-hint" className={`field-base ${tone.input}`} id="workspace-name" pattern="Teasim" required />
            <p className={`m:0 text-caption ${tone.muted}`} id="workspace-name-hint">
              Enter “Teasim” to confirm.
            </p>
          </div>
          <div className="modal-footer pos:static@!sm bg-color:neutral-100">
            <button className={`${ACTION} border-color:neutral-500`} formNoValidate type="submit" value="cancel">
              Cancel
            </button>
            <button className={`${ACTION} bg-color:failure-900 bg-color:failure-950@hover text-color:neutral-100 border-color:transparent`} type="submit" value="delete">
              Delete workspace
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

const rows = [
  specimenRow("live", [
    {
      caption: "A destructive dialog requires the workspace name and returns focus to its trigger.",
      node: <LiveModal />,
    },
  ]),
  specimenRow("parts, flattened", [
    {
      caption: "modal-header · modal-title · modal-body · modal-footer",
      node: (
        <div className={`modal ${FLATTENED} ${SURFACE} max-w:[28rem]`}>
          <div className="modal-header">
            <h2 className="modal-title">Delete workspace</h2>
            <p className={`text-description ${tone.text}`}>This cannot be undone.</p>
          </div>
          <form method="dialog" className="stack-column gap:8">
            <div className="modal-body field">
              <label className="field-label" htmlFor="flattened-workspace-name">
                Workspace name
              </label>
              <input aria-describedby="flattened-workspace-name-hint" className={`field-base ${tone.input}`} id="flattened-workspace-name" pattern="Teasim" required />
              <p className={`m:0 text-caption ${tone.muted}`} id="flattened-workspace-name-hint">
                Enter “Teasim” to confirm.
              </p>
            </div>
            <div className="modal-footer pos:static@!sm bg-color:neutral-100">
              <button className={`${ACTION} border-color:neutral-500`} formNoValidate type="submit" value="cancel">
                Cancel
              </button>
              <button className={`${ACTION} bg-color:failure-900 bg-color:failure-950@hover text-color:neutral-100 border-color:transparent`} type="submit" value="delete">
                Delete workspace
              </button>
            </div>
          </form>
        </div>
      ),
    },
  ]),
  specimenRow("modal-footer", [
    {
      caption: "The action bar stacks on narrow screens and aligns to the end above them.",
      node: (
        <div className={`modal ${FLATTENED} ${SURFACE} max-w:[28rem]`}>
          <div className="modal-footer pos:static@!sm bg-color:neutral-100">
            <button className={`${ACTION} border-color:neutral-500`} type="button">
              Cancel
            </button>
            <button className={`${ACTION} bg-color:primary-800 text-color:primary-000 border-color:transparent`} type="button">
              Confirm
            </button>
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--modal", rows, [null, "modal-header-modal-title-modal-body-modal-footer", "the-action-bar-stacks-on-narrow-screens-and-aligns-to-the-end-above-them"], learningRules, "modal"),
});

export const Modal = meta.story({ name: "modal" });
