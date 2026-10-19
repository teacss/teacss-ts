import { specimenRow, tone } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-look.json";

/**
 * A look is how an element appears in one state, with no trigger. Append the
 * trigger your markup actually exposes: a native pseudo-class, an ARIA state,
 * or a framework data attribute. The same look serves all three.
 */
const CONTROL = `control-base min-h:9 min-h:8@sm p-x:3 ${tone.outline}`;
const PRESS = "transition-property:[scale] transition-duration:150 transition-timing:ease-out transition:none@motion-reduce";

function DataDisabledDemo() {
  const [disabled, setDisabled] = useState(true);
  return (
    <span className="stack-row flex-wrap:wrap gap:2">
      <button className={`${CONTROL} look-dimmed@data-disabled`} data-disabled={disabled ? "" : undefined} type="button">
        data-disabled
      </button>
      <button className={`${CONTROL}`} onClick={() => setDisabled(!disabled)} type="button">
        {disabled ? "Enable" : "Disable"}
      </button>
    </span>
  );
}

function FadeDemo() {
  const [shown, setShown] = useState(true);
  return (
    <span className="stack-row flex-wrap:wrap gap:2 ali:center">
      <button className={CONTROL} onClick={() => setShown(!shown)} type="button">
        {shown ? "Hide" : "Show"}
      </button>
      <span className={`p:2 rd:2x border-width:1 ${tone.outline} transition-opacity look-faded-down@data-hidden`} data-hidden={shown ? undefined : ""}>
        look-faded-down@data-hidden
      </span>
    </span>
  );
}

const MARK = `${tone.inputBare}`;

function DrawerDemo() {
  const [closed, setClosed] = useState(false);
  return (
    <span className="stack-column gap:2">
      <button className={CONTROL} onClick={() => setClosed(!closed)} type="button">
        {closed ? "Open drawer" : "Close drawer"}
      </button>
      <span className="pos:relative d:block w:[16rem] h:20 overflow:hidden rd:2x border-width:1 border-color:neutral-500">
        <span className={`pos:absolute i-t:0 i-e:0 h:100% w:1/2 p:2 bg-color:neutral-200 transition-overlay look-offscreen-inline-end@data-closed look-faded@data-closed`} data-closed={closed ? "" : undefined}>
          Drawer
        </span>
      </span>
    </span>
  );
}

const rows = [
  specimenRow("look-dimmed", [
    {
      caption: "look-dimmed@disabled — the native trigger; control-base composes it with pointer-events:none@disabled",
      node: (
        <button className={`${CONTROL} look-dimmed@disabled`} disabled type="button">
          disabled
        </button>
      ),
    },
    {
      caption: "look-dimmed@data-disabled — the same look on a framework data attribute",
      node: <DataDisabledDemo />,
    },
  ]),
  specimenRow("look-pressed", [
    {
      caption: "look-pressed@active — scale:96 while pressed; the transition stays on the base so release animates, and reduced motion keeps scale:none",
      node: (
        <button className={`${CONTROL} ${PRESS} look-pressed@active`} type="button">
          Press and hold
        </button>
      ),
    },
  ]),
  specimenRow("look-faded · look-faded-down", [
    {
      caption: "look-faded — opacity:0; look-faded-down adds translate-y:2. Modal, sheet, toast and tooltip motion compose them as their start and end states",
      node: <FadeDemo />,
    },
    {
      captionKind: "code",
      caption: "look-faded",
      node: <span className={`look-faded p:2 rd:2x border-width:1 ${tone.outline}`}>look-faded (invisible)</span>,
    },
  ]),
  specimenRow("overlay looks", [
    {
      caption: "transition-overlay · look-offscreen-inline-end · look-faded on a framework attribute; look-offscreen-block-start, look-offscreen-block-end and look-offscreen-inline-start cover the other edges, inline looks mirror in RTL, and look-shown reveals a hidden popup",
      node: <DrawerDemo />,
    },
  ]),
  specimenRow("component state looks", [
    {
      caption: "checkbox--checked · checkbox--mixed · radio--checked · toggle--checked on a framework data attribute; each component composes the same look with its native state",
      node: (
        <span className="stack-row flex-wrap:wrap gap:3 ali:center">
          <span aria-hidden="true" className={`checkbox checkbox--checked@data-checked ${MARK}`} data-checked="" />
          <span aria-hidden="true" className={`checkbox checkbox--mixed@data-indeterminate ${MARK}`} data-indeterminate="" />
          <span aria-hidden="true" className={`radio radio--checked@data-checked ${MARK}`} data-checked="" />
          <span aria-hidden="true" className={`toggle toggle--checked@data-checked ${MARK}`} data-checked="" />
        </span>
      ),
    },
    {
      caption: "breadcrumb-link--current@aria-[current=page] — the current link's look, attached to the attribute the markup exposes",
      node: (
        <a aria-current="page" className="breadcrumb-link breadcrumb-link--current@aria-[current=page]" href="#look-current">
          Current page
        </a>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--look", rows, ["look-dimmed-disabled", null, "look-pressed-active", null, "look-faded", null, "component-state-looks", "breadcrumb-link-current"], learningRules, "look"),
});

export const Look = meta.story({ name: "look" });
