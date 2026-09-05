import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const LABEL = "text-caption text-color:$color-muted-foreground";

const rows = [
  specimenRow("status", [
    {
      caption: "status — A named status dot with a consumer-provided tone",
      node: (
        <>
          <span aria-label="Operational" className="status bg-color:$color-success" role="img" />
          <span aria-label="Degraded" className="status bg-color:$color-warning" role="img" />
          <span aria-label="Down" className="status bg-color:$color-destructive" role="img" />
          <span aria-label="Unknown" className="status bg-color:$color-muted-foreground" role="img" />
        </>
      ),
    },
    {
      caption: "status without a tone — Geometry remains independent from colour",
      node: <span aria-hidden="true" className="status" />,
    },
  ]),
  specimenRow("inline with text", [
    {
      caption: "status inline — Aligns with adjacent text",
      node: (
        <p className={`m:0 max-w:[26rem] ${LABEL}`}>
          <span aria-hidden="true" className="status bg-color:$color-success" /> All six regions are operational.
        </p>
      ),
    },
  ]),
  specimenRow("in a flex row", [
    {
      caption: "status in a flex row — Keeps its circular shape and exposes the state by name",
      node: (
        <div className="vstack gap:2 w:[15rem] max-w:100%">
          <div className="hstack gap:2 border-width:1 border-color:$color-border rd:$radius-md p:3">
            <span aria-label="Operational" className="status bg-color:$color-success" role="img" />
            <span className={`min-w:0 truncate ${LABEL}`}>eu-west-1 primary replica</span>
          </div>
          <div className="hstack gap:2 border-width:1 border-color:$color-border rd:$radius-md p:3">
            <span aria-label="Down" className="status bg-color:$color-destructive" role="img" />
            <span className={`min-w:0 truncate ${LABEL}`}>ap-southeast-2 read replica</span>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("as an overlay", [
    {
      caption: "status overlay — Placement and surrounding ring remain consumer-owned",
      node: (
        <span className="pos:relative d:inline-block">
          <span className="avatar bg-color:$color-secondary text-color:$color-foreground text-dense">AL</span>
          <span aria-label="Online" className="status w:3 h:3 pos:absolute i-b:0 i-e:0 border-width:2 border-color:$color-background bg-color:$color-success" role="img" />
        </span>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Status = meta.story({ name: "status" });
