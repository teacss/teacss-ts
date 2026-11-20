import { specimenRow, tone } from "@teacss/storybooks";
import { useRef } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./modal.usage.json";

const SURFACE = "text-color:neutral-950";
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
            Delete workspace “Acme”?
          </h2>
          <p className={`prose-2x m:0 ${tone.text}`}>This deletes 4 projects and 312 files. You can’t undo this.</p>
        </div>
        <form method="dialog" className="stack-column gap:8">
          <div className="modal-body field">
            <label className="field-label" htmlFor="workspace-name">
              Workspace name{" "}
              <span aria-hidden="true" className={`font-weight:4x ${tone.muted}`}>
                Required
              </span>
            </label>
            <input aria-describedby="workspace-name-hint" className={`field-base ${tone.input}`} id="workspace-name" pattern="Acme" required />
            <p className={`m:0 label-1x ${tone.muted}`} id="workspace-name-hint">
              Enter “Acme” to confirm.
            </p>
          </div>
          <div className="modal-footer pos:static@!sm bg-color:neutral-100">
            <button className={`${ACTION} btn--minimal`} formNoValidate type="submit" value="cancel">
              Cancel
            </button>
            <button className={`${ACTION} btn--failure`} type="submit" value="delete">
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
      captionKind: "code",
      caption: "modal-header · modal-title · modal-body · modal-footer",
      node: (
        <div className={`modal ${FLATTENED} ${SURFACE} max-w:[28rem]`}>
          <div className="modal-header">
            <h2 className="modal-title">Delete workspace “Acme”?</h2>
            <p className={`prose-2x m:0 ${tone.text}`}>This deletes 4 projects and 312 files. You can’t undo this.</p>
          </div>
          <form method="dialog" className="stack-column gap:8">
            <div className="modal-body field">
              <label className="field-label" htmlFor="flattened-workspace-name">
                Workspace name{" "}
                <span aria-hidden="true" className={`font-weight:4x ${tone.muted}`}>
                  Required
                </span>
              </label>
              <input aria-describedby="flattened-workspace-name-hint" className={`field-base ${tone.input}`} id="flattened-workspace-name" pattern="Acme" required />
              <p className={`m:0 label-1x ${tone.muted}`} id="flattened-workspace-name-hint">
                Enter “Acme” to confirm.
              </p>
            </div>
            <div className="modal-footer pos:static@!sm bg-color:neutral-100">
              <button className={`${ACTION} btn--minimal`} formNoValidate type="submit" value="cancel">
                Cancel
              </button>
              <button className={`${ACTION} btn--failure`} type="submit" value="delete">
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
            <button className={`${ACTION} btn--minimal`} type="button">
              Cancel
            </button>
            <button className={`${ACTION} btn--primary`} type="button">
              Save changes
            </button>
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--modal", rows, [null, "modal-header-modal-title-modal-body-modal-footer", "the-action-bar-stacks-on-narrow-screens-and-aligns-to-the-end-above-them"], usage, "modal"),
});

export const Modal = meta.story({ name: "modal" });
