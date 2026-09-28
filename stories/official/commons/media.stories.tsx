import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const rows = [
  specimenRow("media-cover", [
    {
      caption: "media-cover fills both logical axes and crops the image.",
      node: <img alt="Cover example" className="media-cover w:32 h:20" src="/favicon.svg" />,
    },
  ]),
  specimenRow("media-contain", [
    {
      caption: "media-contain fills both logical axes while preserving the whole image.",
      node: <img alt="Contain example" className="media-contain w:32 h:20" src="/favicon.svg" />,
    },
  ]),
  specimenRow("media-fluid", [
    {
      caption: "media-fluid follows the available inline size and keeps intrinsic block size.",
      node: <img alt="Fluid example" className="media-fluid max-w:32" src="/favicon.svg" />,
    },
  ]),
];

const meta = preview.meta({ title: "official/commons", component: VariantGrid, args: { rows } });
export const Media = meta.story({ name: "media" });
