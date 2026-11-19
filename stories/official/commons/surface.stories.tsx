import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./surface.usage.json";

const surfaces = ["surface-panel", "surface-sunken", "surface-tooltip", "surface-menu", "surface-dialog", "surface-fullscreen"];

const rows = [
  ...surfaces.map((surface) =>
    specimenRow(surface, [
      {
        caption: "Role colors, elevation and geometry are shared across both appearances.",
        node: (
          <div className="p:6 bg-color:neutral-100">
            <div className={`${surface} p:5 text-color:neutral-950`}>{surface}</div>
          </div>
        ),
      },
    ]),
  ),
  specimenRow("outlined", [
    {
      caption: "outlined — the hairline border of surface-panel alone, with no fill or radius: frames, tiles and divided regions",
      node: (
        <div className="p:6 bg-color:neutral-100">
          <div className="outlined rd:2x p:5 text-color:neutral-950">outlined</div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--surface", rows, [...surfaces, "outlined"], usage, "surface"),
});
export const Surface = meta.story({ name: "surface" });
