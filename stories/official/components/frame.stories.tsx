import { specimenRow } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-frame.json";

const SHELL = "flex-wrap:wrap border-width:1 border-color:neutral-500 rd:4x overflow:hidden overflow-wrap:anywhere bg-color:neutral-100 text-color:neutral-950";
const FRAME = "max-w:100% border-e-width:1 border-color:neutral-500 bg-color:neutral-150 text-color:neutral-950";
const NAV_LINK = "look-ring@focus-visible d:block p-y:2 p-x:3 rd:4x label-2x text-color:neutral-950 bg-color:neutral-200@aria-[current=page] text-color:primary-900@aria-[current=page] decoration-line:underline@aria-[current=page] outline-color:focused-900@focus-visible";

function ToggleableFrame() {
  const [open, setOpen] = useState(true);

  return (
    <div className={`frame ${SHELL} w:[34rem] max-w:100%`}>
      <nav aria-label="Project sections" className={`frame-side ${FRAME} h:[13rem] w:[11rem] p:3`} hidden={!open} id="frame-sections">
        <ul className="plain-list stack-column gap:1">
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
      <div className="frame-main flex:[1_1_14rem] p:4 p:3@!sm">
        <button aria-controls="frame-sections" aria-expanded={open} className="btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm p-x:2@!sm border-color:neutral-500" onClick={() => setOpen((value) => !value)} type="button">
          {open ? "Hide sections" : "Show sections"}
        </button>
        <p className="prose-2x m:0 m-t:3 text-color:neutral-900">Consumers decide when the sections are available; the frame has no responsive breakpoint.</p>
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
            <ul className="plain-list stack-column gap:1">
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
          <section aria-labelledby="frame-inbox-title" className="frame-main flex:[1_1_14rem] p:4 p:3@!sm">
            <h3 className="m:0 prose-2x font-weight:6x" id="frame-inbox-title">
              Inbox
            </h3>
            <p className="prose-2x m:0 m-t:2 text-color:neutral-900">Content sits beside the side region when space allows and wraps below it in a narrow container.</p>
          </section>
        </div>
      ),
    },
  ]),
  specimenRow("DOM order", [
    {
      captionKind: "text",
      caption: "DOM order — The side region can follow the main region.",
      node: (
        <div className={`frame ${SHELL} w:[34rem] max-w:100%`}>
          <section aria-label="Main content" className="frame-main flex:[1_1_14rem] p:4 p:3@!sm">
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
            <ul className="plain-list stack-column gap:1">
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
          <div className="frame-main flex:[1_1_14rem] p:4 p:3@!sm">
            {/* biome-ignore lint/a11y/noNoninteractiveTabindex: this named overflow specimen must remain keyboard-scrollable. */}
            <section aria-label="Wide report content" className="scroll-x look-ring@focus-visible" tabIndex={0}>
              <p className="prose-2x m:0 white-space:nowrap text-color:neutral-900">A single unbreakable line of tabular content that is far wider than the column it sits in</p>
            </section>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("no baked-in ramp", [
    {
      captionKind: "text",
      caption: "consumer disclosure — The trigger controls whether the side region is present.",
      node: <ToggleableFrame />,
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--frame", rows, ["frame-frame-side-frame-main", "dom-order", "min-inline-size-0", null], learningRules, "frame"),
});

export const Frame = meta.story({ name: "frame" });
