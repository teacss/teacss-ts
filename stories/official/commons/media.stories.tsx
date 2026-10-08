import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-media.json";

// A wide intrinsic image makes the difference between cover and contain visible.
const image = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120"><rect width="240" height="120" fill="#efefef"/><circle cx="120" cy="60" r="42" fill="#202020"/><path d="M0 120 40 60 80 120ZM160 120 200 60 240 120Z" fill="#646464"/></svg>')}`;

const rows = [
  specimenRow("media-cover", [
    {
      caption: "media-cover fills both logical axes of a definite parent and crops the image.",
      node: (
        <div className="inline-size:32 block-size:24">
          <img alt="Circle between two triangles, cropped to fill" className="media-cover" src={image} />
        </div>
      ),
    },
  ]),
  specimenRow("media-contain", [
    {
      caption: "media-contain fills the same box while keeping the whole image visible.",
      node: (
        <div className="inline-size:32 block-size:24">
          <img alt="Complete circle and two triangles" className="media-contain" src={image} />
        </div>
      ),
    },
  ]),
  specimenRow("media-fluid", [
    {
      caption: "media-fluid follows the available inline size and keeps its intrinsic ratio.",
      node: (
        <div className="inline-size:32">
          <img alt="Circle and triangles at their intrinsic aspect ratio" className="media-fluid" src={image} />
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--media", rows, ["media-cover", "media-contain", "media-fluid"], learningRules, "media"),
});
export const Media = meta.story({ name: "media" });
