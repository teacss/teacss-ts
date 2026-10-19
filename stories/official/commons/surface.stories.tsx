import { specimenRow } from "@teacss/storybooks";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-surface.json";

const materials = ["material-surface", "material-sunken", "material-tooltip", "material-menu", "material-dialog", "material-fullscreen"];

function SurfaceSwitch() {
  const [surface, setSurface] = useState(typeof document !== "undefined" && document.documentElement.dataset.cssSurface === "layered" ? "layered" : "hairline");
  return (
    <label className="stack-row gap:2 label-2x">
      Surface style
      <select
        className="select"
        value={surface}
        onChange={(event) => {
          const value = event.currentTarget.value;
          document.documentElement.dataset.cssSurface = value;
          setSurface(value);
        }}
      >
        <option value="hairline">Hairline</option>
        <option value="layered">Layered</option>
      </select>
    </label>
  );
}

const rows = [
  specimenRow("surface style", [{ caption: "The style is set on html and applies to every surface on the page.", node: <SurfaceSwitch /> }]),
  ...materials.map((material) =>
    specimenRow(material, [
      {
        caption: material === "material-surface" ? "A hairline border becomes transparent in layered mode; both reserve the same space." : "Role colors, elevation and geometry are shared across both appearances.",
        node: (
          <div className="p:6 bg-color:neutral-100 bg-color:neutral-150@surface-layered">
            <div className={`${material} p:5 text-color:neutral-950`}>{material}</div>
          </div>
        ),
      },
    ]),
  ),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--surface", rows, [null, ...materials], learningRules, "surface"),
});
export const Surface = meta.story({ name: "surface" });
