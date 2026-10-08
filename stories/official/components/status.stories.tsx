import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-status.json";

const LABEL = "text-caption text-color:neutral-900";
const DOT = "status bg-color:CanvasText@forced-colors";

function StatusLabel({ label, className }: { label: string; className: string }) {
  return (
    <span className={`stack-row-inline gap:2 ${LABEL}`}>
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
          <StatusLabel label="Operational" className="bg-color:success-900" />
          <StatusLabel label="Degraded" className="bg-color:warning-900" />
          <StatusLabel label="Down" className="bg-color:failure-900" />
          <StatusLabel label="Unknown" className="bg-color:neutral-900" />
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
          <span aria-hidden="true" className={`${DOT} bg-color:success-900`} /> All six regions are operational.
        </p>
      ),
    },
  ]),
  specimenRow("in a flex row", [
    {
      caption: "status in a flex row — Keeps its circular shape and exposes the state by name",
      node: (
        <div className="stack-column gap:2 w:[15rem] max-w:100%">
          <div className="stack-row gap:2 border-width:1 border-color:neutral-500 rd:$radius-4x p:3">
            <div className="stack-column gap:1 min-w:0">
              <span className={`overflow-wrap:anywhere ${LABEL}`}>eu-west-1 primary replica</span>
              <StatusLabel label="Operational" className="bg-color:success-900" />
            </div>
          </div>
          <div className="stack-row gap:2 border-width:1 border-color:neutral-500 rd:$radius-4x p:3">
            <div className="stack-column gap:1 min-w:0">
              <span className={`overflow-wrap:anywhere ${LABEL}`}>ap-southeast-2 read replica</span>
              <StatusLabel label="Down" className="bg-color:failure-900" />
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
        <span className="stack-row-inline gap:2">
          <span className="pos:relative d:inline-block">
            <span className="avatar bg-color:neutral-150 text-color:neutral-950 text-dense">AL</span>
            <span aria-hidden="true" className={`${DOT} w:3 h:3 pos:absolute i-b:0 i-e:0 border-width:2 border-color:neutral-100 bg-color:success-900`} />
          </span>
          <span className={LABEL}>Online</span>
        </span>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--status", rows, [null, "status-without-a-tone", "status-inline", null, "status-overlay"], learningRules, "status"),
});

export const Status = meta.story({ name: "status" });
