import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-divider.json";

const TILE = "center-flex min-inline-size:0 overflow-wrap:anywhere text-align:center h:20 rd:4x border-width:1 border-color:neutral-500 bg-color:neutral-150 text-color:neutral-900 label-1x";
const RULE = "text-color:neutral-500";
const LABEL = "text-color:neutral-900 label-1x";
const LONG_LABEL_RULE = "divider gap:2 min-w:2@::before min-w:2@::after";

const rows = [
  specimenRow("divider", [
    {
      captionKind: "text",
      caption: "labelled and empty — gap:4 only appears when a child element exists, so generated whitespace cannot break a bare rule",
      node: (
        <div className="stack-column gap:2 w:[22rem] max-w:100%">
          <div className={TILE}>content</div>
          <div className={`divider ${LABEL}`}>
            <span>OR</span>
          </div>
          <div className={TILE}>content</div>
          <hr className={`divider ${RULE}`} />
          <div className={TILE}>content</div>
        </div>
      ),
    },
  ]),
  specimenRow("the line is currentColor", [
    {
      caption: "currentColor — rule tone follows the divider while labels keep their own readable text tone",
      node: (
        <div className="stack-column gap:2 w:[22rem] max-w:100%">
          <div className={`${LONG_LABEL_RULE} text-color:neutral-500`}>
            <span className="text-color:neutral-900 white-space:normal overflow-wrap:anywhere">neutral-500</span>
          </div>
          <div className={`${LONG_LABEL_RULE} text-color:neutral-900`}>
            <span className="text-color:neutral-900 white-space:normal overflow-wrap:anywhere">neutral-900</span>
          </div>
          <div className={`${LONG_LABEL_RULE} text-color:failure-900`}>
            <span className="text-color:neutral-900 white-space:normal overflow-wrap:anywhere">failure-900</span>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("divider--block", [
    {
      caption: "divider--block — the rule follows the block axis and exposes vertical separator orientation",
      node: (
        <div className="stack-row gap:2 w:[22rem] max-w:100%">
          <div className={`${TILE} flex:1`}>content</div>
          <div className={`divider divider--block ${LABEL}`}>OR</div>
          <div className={`${TILE} flex:1`}>content</div>
        </div>
      ),
    },
    {
      caption: "als:stretch fills the cross axis; divider--block resets the native hr height so vertical rules can stretch",
      node: (
        <div className="stack-row gap:2 w:[22rem] max-w:100%">
          <div className={`${TILE} flex:1`}>content</div>
          <hr aria-orientation="vertical" className={`divider divider--block ${RULE}`} />
          <div className={`${TILE} flex:1`}>content</div>
        </div>
      ),
    },
  ]),
  specimenRow("no margin of its own", [
    {
      caption: "stack-column gap:4 above, gap:1 below — the divider ships no margin, so the parent's gap is the only spacing",
      node: (
        <>
          <div className="stack-column gap:4 w:[10rem]">
            <div className={TILE}>content</div>
            <hr className={`divider ${RULE}`} />
            <div className={TILE}>content</div>
          </div>
          <div className="stack-column gap:1 w:[10rem]">
            <div className={TILE}>content</div>
            <hr className={`divider ${RULE}`} />
            <div className={TILE}>content</div>
          </div>
        </>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--divider", rows, ["labelled-and-empty", "currentcolor", "divider-block", "align-self-stretch-fills-the-cross-axis-divider-block-resets-the-native-hr-heigh", "stack-column-gap-4-above-gap-1-below"], learningRules, "divider"),
});

export const Divider = meta.story({ name: "divider" });
