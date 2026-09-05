// Shared contract for the authored W3C coverage data and its derived Storybook model.

export type W3cTeaCssCoverage = "supported" | "planned" | "unsupported" | "pending";
export type W3cTeaCssRelation = "direct" | "alias" | "composite" | "compatibility" | "not-provided";

export type W3cPropertyCoverageRow = {
  readonly property: string;
  readonly url: string;
  readonly teacss: W3cTeaCssCoverage;
  readonly relation: W3cTeaCssRelation;
  readonly w3cStatus: string;
  readonly syntax: readonly string[];
  readonly note: string;
};

export type W3cPropertyCoverageGroup = {
  readonly module: string;
  readonly supported: number;
  readonly planned: number;
  readonly unsupported: number;
  readonly pending: number;
  readonly direct: number;
  readonly alias: number;
  readonly composite: number;
  readonly compatibility: number;
  readonly total: number;
  readonly rows: readonly W3cPropertyCoverageRow[];
};

export type RawW3cPropertyCoverageRow = Omit<W3cPropertyCoverageRow, "relation"> & Partial<Pick<W3cPropertyCoverageRow, "relation">>;
export type RawW3cPropertyCoverageGroup = {
  readonly module: string;
  readonly rows: readonly RawW3cPropertyCoverageRow[];
};
