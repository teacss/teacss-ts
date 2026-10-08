import { specimenRow, tone } from "@teacss/storybooks";
import { CheckIcon, CircleIcon } from "lucide-react";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-transition.json";

const LABEL = `center-flex-inline min-h:8 p-x:3 rd:$radius-4x border-width:1 ${tone.outline}`;
const ICON = "icon-crossfade grid-area:[1/1] w:5 h:5";

function CrossfadeDemo() {
  const [complete, setComplete] = useState(false);
  return (
    <button aria-pressed={complete} className={`btn ${tone.outline}`} onClick={() => setComplete(!complete)} type="button">
      <span aria-hidden="true" className="d:inline-grid">
        <CircleIcon className={`${ICON} ${complete ? "opacity:0 scale:25@motion-safe filter:[blur(4px)]@motion-safe" : "opacity:100 scale:100@motion-safe filter:[blur(0px)]@motion-safe"}`} />
        <CheckIcon className={`${ICON} ${complete ? "opacity:100 scale:100@motion-safe filter:[blur(0px)]@motion-safe" : "opacity:0 scale:25@motion-safe filter:[blur(4px)]@motion-safe"}`} />
      </span>
      Completed
    </button>
  );
}

const rows = [
  specimenRow("independent icon transition", [{ caption: "icon-crossfade — Consumer-owned stacking, size and state. Opacity, blur and scale transition only when motion is allowed; reduced motion changes state instantly.", node: <CrossfadeDemo /> }]),
  specimenRow("properties", [
    {
      caption: "transition-none · transition-all · transition-colors · transition-opacity · transition-shadow · transition-transform",
      node: (
        <div className="stack-row flex-wrap:wrap gap:2">
          <span className={`transition-none ${LABEL}`}>none</span>
          <span className={`transition-all ${LABEL}`}>all</span>
          <span className={`transition-colors ${LABEL}`}>colors</span>
          <span className={`transition-opacity ${LABEL}`}>opacity</span>
          <span className={`transition-shadow ${LABEL}`}>shadow</span>
          <span className={`transition-transform ${LABEL}`}>transform</span>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--transition", rows, [null, "transition-none-transition-all-transition-colors-transition-opacity-transition-s"], learningRules, "transition"),
});

export const Transition = meta.story({ name: "transition" });
