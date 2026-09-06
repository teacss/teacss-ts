import { specimenRow, VariantGrid } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";

const SHELL = "flex-wrap:wrap border-width:1 border-color:$color-border rd:6x overflow:hidden bg-color:$color-card text-color:$color-card-foreground";
const FRAME = "border-e-width:1 border-color:$color-border bg-color:$color-muted text-color:$color-muted-foreground";
const NAV_LINK = "d:block p-y:2 p-x:3 rd:4x text-control text-color:$color-card-foreground";

function ToggleableFrame() {
  const [open, setOpen] = useState(true);

  return (
    <div className={`frame ${SHELL} w:[34rem] max-w:100%`}>
      {open ? (
        <nav aria-label="Project sections" className={`frame-side ${FRAME} h:[13rem] w:[11rem] p:3`} id="frame-sections">
          <ul className="plain-list vstack gap:1">
            <li>
              <a aria-current="page" className={NAV_LINK} href="#frame-overview">
                Overview
              </a>
            </li>
            <li>
              <a className={NAV_LINK} href="#frame-members">
                Members
              </a>
            </li>
            <li>
              <a className={NAV_LINK} href="#frame-billing">
                Billing
              </a>
            </li>
          </ul>
        </nav>
      ) : null}
      <div className="frame-main flex:[1_1_14rem] p:4">
        <button aria-controls="frame-sections" aria-expanded={open} className="btn border-color:$color-border" onClick={() => setOpen((value) => !value)} type="button">
          {open ? "Hide sections" : "Show sections"}
        </button>
        <p className="text-description m-t:3 text-color:$color-muted-foreground">Consumers decide when the sections are available; the frame has no responsive breakpoint.</p>
      </div>
    </div>
  );
}

const rows = [
  specimenRow("frame · frame-side · frame-main", [
    {
      caption: "frame · frame-side · frame-main — The side keeps its width while content takes the remaining space.",
      node: (
        <div className={`frame ${SHELL} w:[34rem] max-w:100%`}>
          <nav aria-label="Workspace sections" className={`frame-side ${FRAME} h:[13rem] w:[11rem] p:3`}>
            <ul className="plain-list vstack gap:1">
              <li>
                <a aria-current="page" className={NAV_LINK} href="#frame-inbox">
                  Inbox
                </a>
              </li>
              <li>
                <a className={NAV_LINK} href="#frame-drafts">
                  Drafts
                </a>
              </li>
              <li>
                <a className={NAV_LINK} href="#frame-archive">
                  Archive
                </a>
              </li>
            </ul>
          </nav>
          <section aria-labelledby="frame-inbox-title" className="frame-main flex:[1_1_14rem] p:4">
            <h3 className="m:0 text-body font-weight:6x" id="frame-inbox-title">
              Inbox
            </h3>
            <p className="text-description m-t:2 text-color:$color-muted-foreground">Content sits beside the side region when space allows and wraps below it in a narrow container.</p>
          </section>
        </div>
      ),
    },
  ]),
  specimenRow("DOM order", [
    {
      caption: "DOM order — The side region can follow the main region.",
      node: (
        <div className={`frame ${SHELL} w:[34rem] max-w:100%`}>
          <section aria-label="Main content" className="frame-main flex:[1_1_14rem] p:4">
            Main content comes first.
          </section>
          <nav aria-label="Trailing sections" className={`frame-side ${FRAME} h:[9rem] w:[10rem] p:3`}>
            End side
          </nav>
        </div>
      ),
    },
  ]),
  specimenRow("min-inline-size:0", [
    {
      caption: "min-inline-size:0 — Wide content scrolls inside the main region.",
      node: (
        <div className={`frame ${SHELL} w:[30rem] max-w:100%`}>
          <nav aria-label="Report sections" className={`frame-side ${FRAME} h:[11rem] w:[8rem] p:3`}>
            <ul className="plain-list vstack gap:1">
              <li>
                <a className={NAV_LINK} href="#frame-reports">
                  Reports
                </a>
              </li>
              <li>
                <a className={NAV_LINK} href="#frame-exports">
                  Exports
                </a>
              </li>
            </ul>
          </nav>
          <div className="frame-main flex:[1_1_14rem] p:4">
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
      caption: "consumer disclosure — The trigger controls whether the side region is present.",
      node: <ToggleableFrame />,
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Frame = meta.story({ name: "frame" });
