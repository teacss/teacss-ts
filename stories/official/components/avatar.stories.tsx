import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-avatar.json";

const INITIALS = "bg-color:neutral-150 text-color:neutral-950 text-dense";
/** The ring in a group is a border WIDTH; its colour is the page behind it. */
const RING = "border-color:neutral-100";

/** A data URI rather than a network image, so a specimen renders offline. */
function portraitDataUri(shade: string, height = 48): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 ${height}"><rect width="48" height="${height}" fill="${shade}"/><circle cx="24" cy="${Math.round(height * 0.4)}" r="9" fill="#fcfcfc"/><circle cx="24" cy="${height}" r="15" fill="#fcfcfc"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const rows = [
  specimenRow("explicit image part", [
    {
      caption: "avatar-image · avatar-fallback — Explicit image geometry; the consumer controls data-avatar-hidden after load or failure.",
      node: (
        <>
          <span className="avatar" role="img" aria-label="Ada Lovelace">
            <img className="avatar-image" alt="" src={portraitDataUri("#646464")} />
            <span className={`avatar-fallback ${INITIALS}`} aria-hidden="true" data-avatar-hidden>
              AL
            </span>
          </span>
          <span className="avatar" role="img" aria-label="Grace Hopper">
            <img className="avatar-image" alt="" data-avatar-hidden src={portraitDataUri("#8d8d8d")} />
            <span className={`avatar-fallback ${INITIALS}`} aria-hidden="true">
              GH
            </span>
          </span>
        </>
      ),
    },
  ]),
  specimenRow("avatar", [
    {
      caption: "avatar · avatar-fallback — the image is layered over a centred fallback; data-avatar-hidden can switch either part without collapsing the avatar",
      node: (
        <>
          <span className="avatar">
            <img alt="Ada Lovelace" src={portraitDataUri("#646464")} />
            <span aria-hidden="true" className={`avatar-fallback ${INITIALS}`}>
              AL
            </span>
          </span>
          <span className={`avatar ${INITIALS}`}>
            <img alt="" data-avatar-hidden src={portraitDataUri("#8d8d8d")} />
            <span aria-label="Grace Hopper" className="avatar-fallback" role="img">
              GH
            </span>
          </span>
        </>
      ),
    },
  ]),
  specimenRow("the crop", [
    {
      caption: "overflow:hidden rd:50% plus object-fit:cover on the img — a 48×64 source is cropped to the square rather than squashed into it. The default is round; a root radius utility can change the shape.",
      node: (
        <>
          <span className="avatar">
            <img alt="A deliberately tall 48×64 source" src={portraitDataUri("#202020", 64)} />
          </span>
          <img alt="The same source, unclipped" className="w:12 h:16 rd:$radius-4x" src={portraitDataUri("#202020", 64)} />
        </>
      ),
    },
  ]),
  specimenRow("shape inheritance", [
    {
      caption: "avatar-image and avatar-fallback follow the root: default round, rd:0 square, and rd:4x rounded corners.",
      node: (
        <div className="stack-row flex-wrap:wrap gap:3">
          <span className="avatar" role="img" aria-label="Round image">
            <img alt="" className="avatar-image" src={portraitDataUri("#646464")} />
          </span>
          <span className={`avatar ${INITIALS}`} role="img" aria-label="Round fallback">
            <span className="avatar-fallback">AL</span>
          </span>
          <span className="avatar rd:0" role="img" aria-label="Square image">
            <img alt="" className="avatar-image" src={portraitDataUri("#646464")} />
          </span>
          <span className={`avatar rd:0 ${INITIALS}`} role="img" aria-label="Square fallback">
            <span className="avatar-fallback">AL</span>
          </span>
          <span className="avatar rd:4x" role="img" aria-label="Rounded image">
            <img alt="" className="avatar-image" src={portraitDataUri("#646464")} />
          </span>
          <span className={`avatar rd:4x ${INITIALS}`} role="img" aria-label="Rounded fallback">
            <span className="avatar-fallback">AL</span>
          </span>
        </div>
      ),
    },
  ]),
  specimenRow("avatar-group", [
    {
      caption: "avatar-group — visible siblings overlap after the first; a hidden first child does not shift the group. The 2px ring uses the border colour supplied on each avatar.",
      node: (
        <span className="avatar-group">
          <span className="avatar" hidden>
            <img alt="Hidden contributor" src={portraitDataUri("#b4b4b4")} />
          </span>
          <span className={`avatar ${RING}`}>
            <img alt="Ada" src={portraitDataUri("#646464")} />
          </span>
          <span className={`avatar ${RING}`}>
            <img alt="Grace" src={portraitDataUri("#8d8d8d")} />
          </span>
          <span className={`avatar ${RING}`}>
            <img alt="Alan" src={portraitDataUri("#b4b4b4")} />
          </span>
          <span aria-label="3 more people" className={`avatar ${INITIALS} ${RING}`} role="img">
            +3
          </span>
        </span>
      ),
    },
  ]),
  specimenRow("outer ring", [
    {
      caption: "avatar-group · avatar-group--ring — The decorative outer ring preserves image area. +3 reuses avatar; no count alias is needed.",
      node: (
        // biome-ignore lint/a11y/useSemanticElements: This is a named image collection, not a fieldset of form controls.
        <div className="avatar-group avatar-group--ring shadow-outline-color:neutral-100@[&_>_.avatar]" role="group" aria-label="Project contributors">
          <span className="avatar" hidden>
            <img alt="Hidden contributor" className="avatar-image" src={portraitDataUri("#b4b4b4")} />
          </span>
          <span className="avatar">
            <img alt="Ada" className="avatar-image" src={portraitDataUri("#646464")} />
          </span>
          <span className="avatar">
            <img alt="Grace" className="avatar-image" src={portraitDataUri("#8d8d8d")} />
          </span>
          <span aria-label="3 more contributors" className={`avatar ${INITIALS}`} role="img">
            +3
          </span>
        </div>
      ),
    },
    {
      caption: "avatar-group--ring · RTL — Overlap follows inline direction; direct avatar children own the ring.",
      node: (
        // biome-ignore lint/a11y/useSemanticElements: This is a named image collection, not a fieldset of form controls.
        <div className="avatar-group avatar-group--ring shadow-outline-color:neutral-100@[&_>_.avatar]" dir="rtl" lang="ar" role="group" aria-label="المساهمون">
          <span className="avatar">
            <img alt="آدا" className="avatar-image" src={portraitDataUri("#646464")} />
          </span>
          <span className="avatar">
            <img alt="غريس" className="avatar-image" src={portraitDataUri("#8d8d8d")} />
          </span>
          <span aria-label="ثلاثة مساهمين آخرين" className={`avatar ${INITIALS}`} role="img">
            +3
          </span>
        </div>
      ),
    },
  ]),
  specimenRow("in context", [
    {
      caption: "flex-shrink:0 — The avatar keeps its circle; the complete identity wraps onto a new row when space is tight.",
      node: (
        <div className="stack-row flex-wrap:wrap gap:2 w:[16rem] max-w:100% border-width:1 border-color:neutral-500 rd:$radius-4x p:3">
          <span className="avatar">
            <img alt="" src={portraitDataUri("#8d8d8d")} />
          </span>
          <span className="text-caption flex:[1_1_12ch] min-w:0 overflow-wrap:anywhere">grace.hopper@example.com</span>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory(
    "official-components--avatar",
    rows,
    ["avatar-image-avatar-fallback", "avatar-avatar-fallback", "overflow-hidden-rd-50-plus-object-fit-cover-on-the-img", "avatar-image-and-avatar-fallback-follow-the-root-default-round-rd-0-square-and-r", "avatar-group", "avatar-group-avatar-group-ring", "avatar-group-ring-rtl", "flex-shrink-0"],
    learningRules,
    "avatar",
  ),
});

export const Avatar = meta.story({ name: "avatar" });
