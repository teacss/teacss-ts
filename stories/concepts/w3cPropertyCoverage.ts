import { rawW3cPropertyCoverageGroups } from "./w3cPropertyCoverage.data";
import type { RawW3cPropertyCoverageRow, W3cPropertyCoverageGroup, W3cPropertyCoverageRow, W3cTeaCssRelation } from "./w3cPropertyCoverage.types";

export { w3cPropertyCoverageSnapshotAt } from "./w3cPropertyCoverage.data";
export type { W3cPropertyCoverageGroup, W3cPropertyCoverageRow, W3cTeaCssCoverage, W3cTeaCssRelation } from "./w3cPropertyCoverage.types";

function relationFor(row: RawW3cPropertyCoverageRow): W3cTeaCssRelation {
  if (row.relation != null) return row.relation;
  return row.teacss === "supported" ? "direct" : "not-provided";
}

function coverageCounts(rows: readonly W3cPropertyCoverageRow[]) {
  return {
    supported: rows.filter((row) => row.teacss === "supported").length,
    planned: rows.filter((row) => row.teacss === "planned").length,
    unsupported: rows.filter((row) => row.teacss === "unsupported").length,
    pending: rows.filter((row) => row.teacss === "pending").length,
    direct: rows.filter((row) => row.relation === "direct").length,
    alias: rows.filter((row) => row.relation === "alias").length,
    composite: rows.filter((row) => row.relation === "composite").length,
    compatibility: rows.filter((row) => row.relation === "compatibility").length,
    total: rows.length,
  };
}

export const w3cPropertyCoverageGroups: readonly W3cPropertyCoverageGroup[] = rawW3cPropertyCoverageGroups.map((group) => {
  const rows: readonly W3cPropertyCoverageRow[] = group.rows.map((row) => ({ ...row, relation: relationFor(row) }));
  return { module: group.module, rows, ...coverageCounts(rows) };
});

const summaryCounts = w3cPropertyCoverageGroups.reduce(
  (summary, group) => ({
    supported: summary.supported + group.supported,
    planned: summary.planned + group.planned,
    unsupported: summary.unsupported + group.unsupported,
    pending: summary.pending + group.pending,
    direct: summary.direct + group.direct,
    alias: summary.alias + group.alias,
    composite: summary.composite + group.composite,
    compatibility: summary.compatibility + group.compatibility,
    total: summary.total + group.total,
  }),
  { supported: 0, planned: 0, unsupported: 0, pending: 0, direct: 0, alias: 0, composite: 0, compatibility: 0, total: 0 },
);

export const w3cPropertyCoverageSummary = {
  ...summaryCounts,
  groups: w3cPropertyCoverageGroups.length,
} as const;
