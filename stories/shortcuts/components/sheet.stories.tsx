import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { useRef } from "react";
import preview from "#.storybook/preview";

const SURFACE = "border-color:$color-border bg-color:$color-popover text-color:$color-popover-foreground shadow:$shadow-xl bg-color:black/32@::backdrop backdrop-filter:[blur(4px)]@::backdrop";

function SheetDemo({ label, side }: { label: string; side: "sheet--u" | "sheet--e" | "sheet--n" | "sheet--s" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = `sheet-${side}-title`;

  return (
    <>
      <button className={`btn ${tone.outline}`} onClick={() => dialog.current?.showModal()} ref={trigger} type="button">
        Open {label} sheet
      </button>
      <dialog aria-labelledby={titleId} className={`sheet ${side} modal--backdrop-motion ${SURFACE}`} onClose={() => trigger.current?.focus()} ref={dialog}>
        <div className="modal-header">
          <h2 className="modal-title" id={titleId}>
            {label} sheet
          </h2>
          <p className={`text-description ${tone.muted}`}>A native modal panel attached to the logical {label} edge.</p>
        </div>
        <div className="modal-body">
          <p className="text-pretty m:0">The sheet reuses modal parts while its base owns edge geometry, scrolling and reduced-motion behavior.</p>
        </div>
        <form className="modal-footer" method="dialog">
          <button className={`btn ${tone.outline}`} type="submit">
            Close
          </button>
        </form>
      </dialog>
    </>
  );
}

const rows = [
  specimenRow("logical side", [
    { caption: "sheet · sheet--u", node: <SheetDemo label="block start" side="sheet--u" /> },
    { caption: "sheet · sheet--e", node: <SheetDemo label="inline end" side="sheet--e" /> },
    { caption: "sheet · sheet--n", node: <SheetDemo label="block end" side="sheet--n" /> },
    { caption: "sheet · sheet--s", node: <SheetDemo label="inline start" side="sheet--s" /> },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Sheet = meta.story({ name: "sheet" });
