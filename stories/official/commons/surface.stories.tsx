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
  specimenRow("scrim", [
    {
      caption: "scrim — the translucent black behind a dialog; modal and sheet put it on their ::backdrop",
      node: (
        <div className="pos:relative d:grid w:[24rem] max-w:100% h:40 rd:4x overflow:hidden outlined">
          <p className="prose-2x m:0 p:4">Page content stays in place behind the scrim.</p>
          <div className="scrim fill-absolute center-flex p:4">
            <div className="surface-dialog p:4 text-color:neutral-950">Dialog above the scrim</div>
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--surface", rows, [...surfaces, "outlined", "scrim"], usage, "surface"),
});
export const Surface = meta.story({ name: "surface" });
