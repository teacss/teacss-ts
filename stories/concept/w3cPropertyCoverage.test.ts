import { describe, expect, it } from "bun:test";
import { w3cPropertyCoverageGroups, w3cPropertyCoverageSummary } from "./w3cPropertyCoverage";

describe("W3C mask-border coverage", () => {
  it("marks the removed mask-border family as Not provided", () => {
    const masking = w3cPropertyCoverageGroups.find((group) => group.module === "css-masking-1");

    expect(masking?.rows.find((row) => row.property === "mask-border")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-mode")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-outset")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-repeat")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-slice")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-source")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-width")?.teacss).toEqual("unsupported");
    expect(masking?.supported).toEqual(12);
    expect(masking?.planned).toEqual(0);
    expect(masking?.unsupported).toEqual(8);
    expect(w3cPropertyCoverageSummary.supported).toEqual(577);
    expect(w3cPropertyCoverageSummary.planned).toEqual(0);
    expect(w3cPropertyCoverageSummary.unsupported).toEqual(147);
  });
});

describe("W3C properties without current Chromium support", () => {
  it("marks removed TeaCSS rules as Not provided", () => {
    const row = (module: string, property: string) => w3cPropertyCoverageGroups.find((group) => group.module === module)?.rows.find((candidate) => candidate.property === property);

    expect(row("css-box-4", "margin-trim")?.teacss).toEqual("unsupported");
    expect(row("css-fonts-4", "font-synthesis-position")?.teacss).toEqual("unsupported");
    expect(row("css-fonts-4", "font-width")?.teacss).toEqual("unsupported");
    expect(row("css-grid-3", "flow-tolerance")?.teacss).toEqual("unsupported");
    expect(row("css-overflow-4", "block-ellipsis")?.teacss).toEqual("unsupported");
    expect(row("css-overflow-4", "continue")?.teacss).toEqual("unsupported");
    expect(row("css-overflow-4", "max-lines")?.teacss).toEqual("unsupported");
    expect(row("css-speech-1", "speak-as")?.teacss).toEqual("unsupported");
    expect(row("css-text-4", "hanging-punctuation")?.teacss).toEqual("unsupported");
    expect(row("css-text-decor-4", "text-decoration-inset")?.teacss).toEqual("unsupported");
    expect(row("css-text-decor-4", "text-decoration-skip")?.teacss).toEqual("unsupported");

    expect(row("css-box-4", "margin-trim")?.syntax).toEqual([]);
    expect(row("css-fonts-4", "font-synthesis-position")?.syntax).toEqual([]);
    expect(row("css-fonts-4", "font-width")?.syntax).toEqual([]);
    expect(row("css-grid-3", "flow-tolerance")?.syntax).toEqual([]);
    expect(row("css-overflow-4", "block-ellipsis")?.syntax).toEqual([]);
    expect(row("css-overflow-4", "continue")?.syntax).toEqual([]);
    expect(row("css-overflow-4", "max-lines")?.syntax).toEqual([]);
    expect(row("css-speech-1", "speak-as")?.syntax).toEqual([]);
    expect(row("css-text-4", "hanging-punctuation")?.syntax).toEqual([]);
    expect(row("css-text-decor-4", "text-decoration-inset")?.syntax).toEqual([]);
    expect(row("css-text-decor-4", "text-decoration-skip")?.syntax).toEqual([]);
  });
});
