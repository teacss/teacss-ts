import { describe, expect, it } from "bun:test";
import { w3cPropertyCoverageGroups, w3cPropertyCoverageSummary } from "./w3cPropertyCoverage";

describe("W3C mask-border coverage", () => {
  it("keeps the removed mask-border family planned", () => {
    const masking = w3cPropertyCoverageGroups.find((group) => group.module === "css-masking-1");

    expect(masking?.rows.find((row) => row.property === "mask-border")?.teacss).toEqual("planned");
    expect(masking?.rows.find((row) => row.property === "mask-border-mode")?.teacss).toEqual("planned");
    expect(masking?.rows.find((row) => row.property === "mask-border-outset")?.teacss).toEqual("planned");
    expect(masking?.rows.find((row) => row.property === "mask-border-repeat")?.teacss).toEqual("planned");
    expect(masking?.rows.find((row) => row.property === "mask-border-slice")?.teacss).toEqual("planned");
    expect(masking?.rows.find((row) => row.property === "mask-border-source")?.teacss).toEqual("planned");
    expect(masking?.rows.find((row) => row.property === "mask-border-width")?.teacss).toEqual("planned");
    expect(masking?.supported).toEqual(12);
    expect(masking?.planned).toEqual(7);
    expect(masking?.unsupported).toEqual(1);
    expect(w3cPropertyCoverageSummary.supported).toEqual(588);
    expect(w3cPropertyCoverageSummary.planned).toEqual(7);
    expect(w3cPropertyCoverageSummary.unsupported).toEqual(129);
  });
});
