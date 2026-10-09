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
      caption: "look-faded",
      node: <span className={`look-faded p:2 rd:2x border-width:1 ${tone.outline}`}>look-faded (invisible)</span>,
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--look", rows, ["look-dimmed-disabled", null, "look-pressed-active", null, "look-faded"], learningRules, "look"),
});

export const Look = meta.story({ name: "look" });
