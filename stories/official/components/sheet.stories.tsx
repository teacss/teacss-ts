import { specimenRow, tone } from "@teacss/storybooks";
import { useRef } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-sheet.json";

const ACTION = "btn white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm p-y:2 max-w:100% overflow-wrap:anywhere";

function SheetDemo({ label, side, safeArea = false }: { label: string; side: "sheet--block-start" | "sheet--inline-end" | "sheet--block-end" | "sheet--inline-start" | "sheet--top" | "sheet--right" | "sheet--bottom" | "sheet--left"; safeArea?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = `sheet-${side}${safeArea ? "-safe" : ""}-title`;

  return (
    <>
      <button
        className={`${ACTION} btn--outline`}
        onClick={(event) => {
          event.currentTarget.focus();
          dialog.current?.showModal();
        }}
        ref={trigger}
        type="button"
      >
        Open {label} sheet
      </button>
      <dialog
        aria-labelledby={titleId}
        className={`sheet ${side} ${safeArea ? "sheet--safe-area" : ""} modal--backdrop-motion text-color:neutral-950 bg-color:neutral-950/32@::backdrop`}
        dir={safeArea ? "rtl" : undefined}
        onClose={(event) => {
          if (!event.currentTarget.open && (document.activeElement === document.body || event.currentTarget.contains(document.activeElement))) trigger.current?.focus();
        }}
        ref={dialog}
      >
        <div className="modal-header">
          <h2 className="modal-title" id={titleId}>
            {label} sheet
          </h2>
          <p className={`prose-2x m:0 ${tone.text}`}>{safeArea ? "Logical inline end mirrors in RTL; device-safe padding follows physical screen edges." : `A native modal panel attached to the logical ${label} edge.`}</p>
        </div>
        <div className="modal-body">
          <p className="text-pretty m:0">The sheet reuses modal parts while its base owns edge geometry, scrolling and reduced-motion behavior.</p>
        </div>
        <form className="modal-footer pos:static i-n:auto i-n:auto@sm m-n:0 m-n:0@sm p-n:0 p-n:0@sm bg-color:neutral-100" method="dialog">
          <button className={`${ACTION} btn--outline`} type="submit">
            Close
          </button>
        </form>
      </dialog>
    </>
  );
}

function MotionOnlyDemo() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className={`${ACTION} btn--outline`}
        onClick={(event) => {
          event.currentTarget.focus();
          dialog.current?.showModal();
        }}
        type="button"
      >
        Open motion-only panel
      </button>
      <dialog aria-labelledby="sheet-motion-title" className="modal sheet-motion text-color:neutral-950 bg-color:neutral-950/32@::backdrop" ref={dialog}>
        <h2 className="modal-title" id="sheet-motion-title">
          Motion-only panel
        </h2>
        <p className="m:0">sheet-motion supplies open-state transitions. This panel uses modal geometry, without sheet or a slide direction.</p>
        <form method="dialog">
          <button className={`${ACTION} btn--outline`} type="submit">
            Close motion-only panel
          </button>
        </form>
      </dialog>
    </>
  );
}

const rows = [
  specimenRow("independent motion", [{ caption: "sheet-motion — Layout-free open-state transitions; native dialog owns Escape and focus return.", node: <MotionOnlyDemo /> }]),
  specimenRow("logical side", [
    { captionKind: "code", caption: "sheet · sheet--block-start", node: <SheetDemo label="block start" side="sheet--block-start" /> },
    { captionKind: "code", caption: "sheet · sheet--inline-end", node: <SheetDemo label="inline end" side="sheet--inline-end" /> },
    { captionKind: "code", caption: "sheet · sheet--block-end", node: <SheetDemo label="block end" side="sheet--block-end" /> },
    { captionKind: "code", caption: "sheet · sheet--inline-start", node: <SheetDemo label="inline start" side="sheet--inline-start" /> },
  ]),
  specimenRow("physical side", [
    { caption: "sheet · sheet--top — Fixed viewport edge; never mirrors with direction.", node: <SheetDemo label="top" side="sheet--top" /> },
    { captionKind: "code", caption: "sheet · sheet--right", node: <SheetDemo label="right" side="sheet--right" /> },
    { captionKind: "code", caption: "sheet · sheet--bottom", node: <SheetDemo label="bottom" side="sheet--bottom" /> },
    { captionKind: "code", caption: "sheet · sheet--left", node: <SheetDemo label="left" side="sheet--left" /> },
  ]),
  specimenRow("safe area", [{ caption: "sheet · sheet--inline-end · sheet--safe-area — RTL placement with physical device-safe padding on all four edges, minimum 2rem.", node: <SheetDemo label="safe area" side="sheet--inline-end" safeArea /> }]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--sheet", rows, [null, null, null, null, null, null, null, null, null, null], learningRules, "sheet"),
});

export const Sheet = meta.story({ name: "sheet" });
