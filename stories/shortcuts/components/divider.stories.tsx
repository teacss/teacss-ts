import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const TILE = "centered h:20 rd:6x border-width:1 border-color:$color-border bg-color:$color-muted text-color:$color-muted-foreground text-caption";
const RULE = "text-color:$color-border";
const LABEL = "text-color:$color-muted-foreground text-caption";

const rows = [
  specimenRow("divider", [
    {
      caption: "labelled and empty — gap:4 only appears when a child element exists, so generated whitespace cannot break a bare rule",
      node: (
        <div className="vstack gap:2 w:[22rem] max-w:100%">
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
        <div className="vstack gap:2 w:[22rem] max-w:100%">
          <div className="divider text-color:$color-border">
            <span className="text-color:$color-muted-foreground">border</span>
          </div>
          <div className="divider text-color:$color-muted-foreground">
            <span className="text-color:$color-muted-foreground">muted-foreground</span>
          </div>
          <div className="divider text-color:$color-destructive">
            <span className="text-color:$color-muted-foreground">destructive</span>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("divider--block", [
    {
      caption: "divider--block — the rule follows the block axis and exposes vertical separator orientation",
      node: (
        <div className="hstack gap:2 w:[22rem] max-w:100%">
          <div className={`${TILE} flex:1`}>content</div>
          <div className={`divider divider--block ${LABEL}`}>OR</div>
          <div className={`${TILE} flex:1`}>content</div>
        </div>
      ),
    },
    {
      caption: "align-self:stretch does both jobs — full width in a column parent, full height in a row parent, with no per-variant size override",
      node: (
        <div className="hstack gap:2 w:[22rem] max-w:100%">
          <div className={`${TILE} flex:1`}>content</div>
          <hr aria-orientation="vertical" className={`divider divider--block ${RULE}`} />
          <div className={`${TILE} flex:1`}>content</div>
        </div>
      ),
    },
  ]),
  specimenRow("no margin of its own", [
    {
      caption: "vstack gap:4 above, gap:1 below — the divider ships no margin, so the parent's gap is the only spacing",
      node: (
        <>
          <div className="vstack gap:4 w:[10rem]">
            <div className={TILE}>content</div>
            <hr className={`divider ${RULE}`} />
            <div className={TILE}>content</div>
          </div>
          <div className="vstack gap:1 w:[10rem]">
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
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Divider = meta.story({ name: "divider" });
