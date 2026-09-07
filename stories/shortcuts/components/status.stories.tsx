import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const LABEL = "text-caption text-color:$color-muted-foreground";
const DOT = "status bg-color:CanvasText@forced-colors";

function StatusLabel({ label, className }: { label: string; className: string }) {
  return (
    <span className={`inline-hstack gap:2 ${LABEL}`}>
      <span aria-hidden="true" className={`${DOT} ${className}`} />
      {label}
    </span>
  );
}

const rows = [
  specimenRow("status", [
    {
      caption: "status — Pair each consumer-provided tone with a visible state label",
      node: (
        <>
          <StatusLabel label="Operational" className="bg-color:$color-success" />
          <StatusLabel label="Degraded" className="bg-color:$color-warning" />
          <StatusLabel label="Down" className="bg-color:$color-destructive" />
          <StatusLabel label="Unknown" className="bg-color:$color-muted-foreground" />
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
          <span aria-hidden="true" className={`${DOT} bg-color:$color-success`} /> All six regions are operational.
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
            <div className="vstack gap:1 min-w:0">
              <span className={`overflow-wrap:anywhere ${LABEL}`}>eu-west-1 primary replica</span>
              <StatusLabel label="Operational" className="bg-color:$color-success" />
            </div>
          </div>
          <div className="hstack gap:2 border-width:1 border-color:$color-border rd:$radius-md p:3">
            <div className="vstack gap:1 min-w:0">
              <span className={`overflow-wrap:anywhere ${LABEL}`}>ap-southeast-2 read replica</span>
              <StatusLabel label="Down" className="bg-color:$color-destructive" />
            </div>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("as an overlay", [
    {
      caption: "status overlay — Placement and surrounding ring remain consumer-owned",
      node: (
        <span className="inline-hstack gap:2">
          <span className="pos:relative d:inline-block">
            <span className="avatar bg-color:$color-secondary text-color:$color-foreground text-dense">AL</span>
            <span aria-hidden="true" className={`${DOT} w:3 h:3 pos:absolute i-b:0 i-e:0 border-width:2 border-color:$color-background bg-color:$color-success`} />
          </span>
          <span className={LABEL}>Online</span>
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
