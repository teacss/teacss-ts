import { specimenRow } from "@teacss/storybooks";
import { useId, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-collapse.json";

/** Collapse composes native open; component-managed state attaches the open looks to its own trigger. */
const SURFACE = "border-width:1 border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950";
const BODY = "text-caption text-color:neutral-900";

function DataOpenCollapse() {
  const contentId = useId();
  const [open, setOpen] = useState(false);

  return (
    <div className={`collapse collapse--open@data-open ${SURFACE} w:[22rem] max-w:100%`} data-open={open ? "" : undefined}>
      <button aria-controls={contentId} aria-expanded={open} className="collapse-title" onClick={() => setOpen((was) => !was)} type="button">
        Billing details
        <span aria-hidden="true" className="collapse-icon collapse-icon--open@in-data-open chevron-down" />
      </button>
      <div className={`collapse-content collapse-content--open@in-data-open ${BODY}`} id={contentId}>
        collapse--open@data-open, collapse-content--open@in-data-open and collapse-icon--open@in-data-open follow the attribute.
      </div>
    </div>
  );
}

const rows = [
  specimenRow("native fragments", [
    {
      caption: "collapse-motion · collapse-marker-reset · collapse-chevron — native disclosure without prescribed spacing; reduced motion stays instant",
      node: (
        <details className={`collapse-motion ${SURFACE} w:[22rem] max-w:100%`}>
          <summary className="collapse-marker-reset collapse-chevron look-ring@focus-visible stack-row juc:space-between gap:3 p:4 cursor:pointer">Native height animation</summary>
          <div className={`p:4 ${BODY}`}>
            <p>Use these fragments without the grid-based collapse class.</p>
            <details className="collapse-motion m-t:3">
              <summary className="collapse-marker-reset collapse-chevron look-ring@focus-visible stack-row juc:space-between gap:3 cursor:pointer">Independent nested disclosure</summary>
              <p className="p-y:3">Only this summary responds to this details element.</p>
            </details>
          </div>
        </details>
      ),
    },
  ]),
  specimenRow("native details", [
    {
      caption: "collapse · collapse-title · collapse-content — the native marker is removed and ::details-content carries the closing content-visibility transition",
      node: (
        <div className="stack-column gap:2 w:[22rem] max-w:100%">
          <details className={`collapse ${SURFACE}`}>
            <summary className="collapse-title">
              What ships in this package?
              <span aria-hidden="true" className="collapse-icon chevron-down" />
            </summary>
            <div className={`collapse-content ${BODY}`}>Layout, geometry, type metrics and motion; consumers supply color.</div>
          </details>
          <details className={`collapse ${SURFACE}`} open>
            <summary className="collapse-title">
              Open on load
              <span aria-hidden="true" className="collapse-icon chevron-down" />
            </summary>
            <div className={`collapse-content ${BODY}`}>The open attribute controls the initial state.</div>
          </details>
        </div>
      ),
    },
  ]),
  specimenRow("data-open", [
    {
      caption: "[data-open] — the open looks on a framework attribute; native details compose them with [open], and collapse-chevron--open does the same for collapse-chevron",
      node: <DataOpenCollapse />,
    },
  ]),
  specimenRow("collapse-folds", [
    {
      caption: "collapse-folds — a fold-without-motion contract hides every non-summary child while the details element is closed",
      node: (
        <details className={`collapse-folds ${SURFACE} w:[22rem] max-w:100%`}>
          <summary className="collapse-title">Static disclosure</summary>
          <div className={`p:4 ${BODY}`}>This body appears immediately with no grid transition.</div>
        </details>
      ),
    },
  ]),
  specimenRow("collapse-title", [
    {
      caption: "collapse-title · collapse-icon — end padding keeps wrapped text clear of the state indicator",
      node: (
        <details className={`collapse ${SURFACE} w:[22rem] max-w:100%`} open>
          <summary className="collapse-title">
            The chevron sits in the reserved gutter
            <span aria-hidden="true" className="collapse-icon chevron-down" />
          </summary>
          <div className={`collapse-content ${BODY}`}>Reserved end padding keeps wrapped titles clear of the indicator.</div>
        </details>
      ),
    },
  ]),
  specimenRow("the padding animates too", [
    {
      caption: "collapse-content — block-end padding transitions with the panel",
      node: (
        <details className={`collapse ${SURFACE} w:[22rem] max-w:100%`}>
          <summary className="collapse-title">
            Open and close this a few times
            <span aria-hidden="true" className="collapse-icon chevron-down" />
          </summary>
          <div className={`collapse-content ${BODY}`}>The panel and its block-end padding finish together.</div>
        </details>
      ),
    },
  ]),
  specimenRow("override", [
    {
      caption: "collapse rd:0 — the base uses rd:4x and an unconditional utility can still square it",
      node: (
        <details className={`collapse rd:0 ${SURFACE} w:[22rem] max-w:100%`} open>
          <summary className="collapse-title p:3 p-e:10">
            Squared, with a tighter title
            <span aria-hidden="true" className="collapse-icon chevron-down" />
          </summary>
          <div className={`collapse-content p-x:3 ${BODY}`}>Radius and padding overridden on the elements themselves.</div>
        </details>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--collapse", rows, ["collapse-motion-collapse-marker-reset-collapse-chevron", "collapse-collapse-title-collapse-content", null, "collapse-folds", "collapse-title-collapse-icon", "collapse-content", "collapse-rd-0"], learningRules, "collapse"),
});

export const Collapse = meta.story({ name: "collapse" });
