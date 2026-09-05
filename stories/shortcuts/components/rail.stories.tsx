import { specimenRow, VariantGrid } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";

const SHELL = "flex-wrap:wrap border-width:1 border-color:$color-border rd:6x overflow:hidden bg-color:$color-card text-color:$color-card-foreground";
const RAIL = "border-e-width:1 border-color:$color-border bg-color:$color-muted text-color:$color-muted-foreground";
const NAV_LINK = "d:block p-y:2 p-x:3 rd:4x text-control text-color:$color-card-foreground";

function ToggleableRail() {
  const [open, setOpen] = useState(true);

  return (
    <div className={`rail ${SHELL} w:[34rem] max-w:100%`}>
      {open ? (
        <nav aria-label="Project sections" className={`rail-side ${RAIL} h:[13rem] w:[11rem] p:3`} id="rail-sections">
          <ul className="plain-list vstack gap:1">
            <li>
              <a aria-current="page" className={NAV_LINK} href="#rail-overview">
                Overview
              </a>
            </li>
            <li>
              <a className={NAV_LINK} href="#rail-members">
                Members
              </a>
            </li>
            <li>
              <a className={NAV_LINK} href="#rail-billing">
                Billing
              </a>
            </li>
          </ul>
        </nav>
      ) : null}
      <div className="rail-main flex:[1_1_14rem] p:4">
        <button aria-controls="rail-sections" aria-expanded={open} className="btn border-color:$color-border" onClick={() => setOpen((value) => !value)} type="button">
          {open ? "Hide sections" : "Show sections"}
        </button>
        <p className="text-description m-t:3 text-color:$color-muted-foreground">Consumers decide when the sections are available; the rail has no responsive breakpoint.</p>
      </div>
    </div>
  );
}

const rows = [
  specimenRow("rail · rail-side · rail-main", [
    {
      caption: "rail · rail-side · rail-main — The side keeps its width while content takes the remaining space.",
      node: (
        <div className={`rail ${SHELL} w:[34rem] max-w:100%`}>
          <nav aria-label="Workspace sections" className={`rail-side ${RAIL} h:[13rem] w:[11rem] p:3`}>
            <ul className="plain-list vstack gap:1">
              <li>
                <a aria-current="page" className={NAV_LINK} href="#rail-inbox">
                  Inbox
                </a>
              </li>
              <li>
                <a className={NAV_LINK} href="#rail-drafts">
                  Drafts
                </a>
              </li>
              <li>
                <a className={NAV_LINK} href="#rail-archive">
                  Archive
                </a>
              </li>
            </ul>
          </nav>
          <section aria-labelledby="rail-inbox-title" className="rail-main flex:[1_1_14rem] p:4">
            <h3 className="m:0 text-body font-weight:6x" id="rail-inbox-title">
              Inbox
            </h3>
            <p className="text-description m-t:2 text-color:$color-muted-foreground">Content sits beside the rail when space allows and wraps below it in a narrow container.</p>
          </section>
        </div>
      ),
    },
  ]),
  specimenRow("DOM order", [
    {
      caption: "DOM order — The side region can follow the main region.",
      node: (
        <div className={`rail ${SHELL} w:[34rem] max-w:100%`}>
          <section aria-label="Main content" className="rail-main flex:[1_1_14rem] p:4">
            Main content comes first.
          </section>
          <nav aria-label="Trailing sections" className={`rail-side ${RAIL} h:[9rem] w:[10rem] p:3`}>
            End rail
          </nav>
        </div>
      ),
    },
  ]),
  specimenRow("min-inline-size:0", [
    {
      caption: "min-inline-size:0 — Wide content scrolls inside the main region.",
      node: (
        <div className={`rail ${SHELL} w:[30rem] max-w:100%`}>
          <nav aria-label="Report sections" className={`rail-side ${RAIL} h:[11rem] w:[8rem] p:3`}>
            <ul className="plain-list vstack gap:1">
              <li>
                <a className={NAV_LINK} href="#rail-reports">
                  Reports
                </a>
              </li>
              <li>
                <a className={NAV_LINK} href="#rail-exports">
                  Exports
                </a>
              </li>
            </ul>
          </nav>
          <div className="rail-main flex:[1_1_14rem] p:4">
            <div className="overflow-x:auto">
              <p className="text-description white-space:nowrap text-color:$color-muted-foreground">A single unbreakable line of tabular content that is far wider than the column it sits in</p>
            </div>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("no baked-in ramp", [
    {
      caption: "consumer disclosure — The trigger controls whether the rail is present.",
      node: <ToggleableRail />,
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Rail = meta.story({ name: "rail" });
