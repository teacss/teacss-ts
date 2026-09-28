import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { w3cCssPropertyLinks } from "@teacss/storybooks/standard/w3cCssPropertyLinks.generated";
import { w3cPropertyCoverageGroups, w3cPropertyCoverageSummary } from "./w3cPropertyCoverage";

const coverageRows = w3cPropertyCoverageGroups.flatMap((group) => group.rows);

function coverageRow(property: string) {
  return coverageRows.find((row) => row.property === property);
}

describe("W3C coverage invariants", () => {
  it("keeps the coverage contract, data, and derivation in separate modules", () => {
    const contractSource = readFileSync(new URL("./w3cPropertyCoverage.types.ts", import.meta.url), "utf8");
    const dataSource = readFileSync(new URL("./w3cPropertyCoverage.data.ts", import.meta.url), "utf8");
    const derivationSource = readFileSync(new URL("./w3cPropertyCoverage.ts", import.meta.url), "utf8");

    expect(contractSource).toContain("export type W3cPropertyCoverageRow");
    expect(dataSource).toContain("export const rawW3cPropertyCoverageGroups");
    expect(derivationSource.split("\n").length < 100).toEqual(true);
    expect(derivationSource).not.toContain('"property": "azimuth"');
  });

  it("covers each property in the local W3C index exactly once", () => {
    const coverageProperties = coverageRows.map((row) => row.property);

    expect([...coverageProperties].sort()).toEqual(Object.keys(w3cCssPropertyLinks).sort());
    expect(new Set(coverageProperties).size).toEqual(coverageProperties.length);
  });

  it("keeps every row complete and linked to an official CSS specification", () => {
    expect(coverageRows.filter((row) => !row.note.trim()).map((row) => row.property)).toEqual([]);
    expect(coverageRows.filter((row) => !/^https:\/\/(?:www\.w3\.org|drafts\.csswg\.org)\//.test(row.url)).map((row) => row.property)).toEqual([]);
  });

  it("publishes syntax only for provided properties", () => {
    expect(coverageRows.filter((row) => row.teacss === "supported" && row.syntax.length === 0).map((row) => row.property)).toEqual([]);
    expect(coverageRows.filter((row) => row.teacss !== "supported" && row.syntax.length > 0).map((row) => row.property)).toEqual([]);
    expect(coverageRows.filter((row) => row.teacss === "supported" && row.relation === "not-provided").map((row) => row.property)).toEqual([]);
    expect(coverageRows.filter((row) => row.teacss !== "supported" && row.relation !== "not-provided").map((row) => row.property)).toEqual([]);
  });

  it("derives group and summary counters from the rows", () => {
    expect(
      w3cPropertyCoverageGroups.every(
        (group) =>
          group.supported === group.rows.filter((row) => row.teacss === "supported").length &&
          group.planned === group.rows.filter((row) => row.teacss === "planned").length &&
          group.unsupported === group.rows.filter((row) => row.teacss === "unsupported").length &&
          group.pending === group.rows.filter((row) => row.teacss === "pending").length &&
          group.direct === group.rows.filter((row) => row.relation === "direct").length &&
          group.alias === group.rows.filter((row) => row.relation === "alias").length &&
          group.composite === group.rows.filter((row) => row.relation === "composite").length &&
          group.compatibility === group.rows.filter((row) => row.relation === "compatibility").length &&
          group.total === group.rows.length,
      ),
    ).toEqual(true);
    expect(w3cPropertyCoverageSummary).toEqual({
      alias: 2,
      compatibility: 1,
      direct: 568,
      groups: 85,
      pending: 1,
      planned: 5,
      composite: 2,
      supported: 573,
      total: 725,
      unsupported: 146,
    });
  });
});

describe("public W3C coverage exceptions", () => {
  it("uses the public display and logical-axis prefixes", () => {
    expect(coverageRow("display")?.syntax).toEqual(["d:"]);
    expect(coverageRow("overflow-clip-margin-inline")?.syntax).toEqual(["overflow-clip-m-inline:"]);
    expect(coverageRow("overflow-clip-margin-block")?.syntax).toEqual(["overflow-clip-m-block:"]);
    expect(coverageRow("scroll-margin-inline")?.syntax).toEqual(["scroll-m-inline:"]);
    expect(coverageRow("scroll-margin-block")?.syntax).toEqual(["scroll-m-block:"]);
    expect(coverageRow("scroll-padding-inline")?.syntax).toEqual(["scroll-p-inline:"]);
    expect(coverageRow("scroll-padding-block")?.syntax).toEqual(["scroll-p-block:"]);
  });

  it("does not expose the CSS all property", () => {
    expect(coverageRow("all")?.teacss).toEqual("unsupported");
    expect(coverageRow("all")?.relation).toEqual("not-provided");
    expect(coverageRow("all")?.syntax).toEqual([]);
    expect(coverageRow("all")?.note.includes("Applications own any element-reset CSS")).toEqual(true);
  });

  it("does not expose the user-agent-only overlay property as author syntax", () => {
    expect(coverageRow("overlay")?.teacss).toEqual("unsupported");
    expect(coverageRow("overlay")?.relation).toEqual("not-provided");
    expect(coverageRow("overlay")?.syntax).toEqual([]);
    expect(coverageRow("overlay")?.note.includes("user agent")).toEqual(true);
  });

  it("distinguishes direct properties from composite utilities and compatibility output", () => {
    expect(coverageRow("display")?.relation).toEqual("direct");
    expect(coverageRow("clip")?.relation).toEqual("composite");
    expect(coverageRow("line-clamp")?.relation).toEqual("composite");
    expect(coverageRow("-webkit-line-clamp")?.relation).toEqual("compatibility");
  });

  it("reserves recipe language for recipe definitions", () => {
    expect(coverageRows.filter((row) => row.note.includes("component-specific recipe")).map((row) => row.property)).toEqual([]);
    expect(coverageRow("line-clamp")?.note.includes("compatibility composite utility")).toEqual(true);
    expect(coverageRow("color-scheme")?.note.includes("component-specific `recipe` definition")).toEqual(true);
  });

  it("reports exact W3C publication statuses without deriving TeaCSS maturity labels", () => {
    const lineGrid = coverageRow("line-grid");
    const navLeft = coverageRow("nav-left");
    const imageOrientation = coverageRow("image-orientation");

    expect(lineGrid?.w3cStatus).toEqual("WD");
    expect(navLeft?.w3cStatus).toEqual("WD");
    expect(imageOrientation?.w3cStatus).toEqual("ED");
    expect(imageOrientation?.teacss).toEqual("unsupported");
    expect(imageOrientation?.syntax).toEqual([]);
    expect(coverageRows.filter((row) => "maturity" in row)).toEqual([]);
  });

  it("keeps omitted shorthands out while exposing their longhands", () => {
    expect(coverageRow("scroll-timeline")?.syntax).toEqual([]);
    expect(coverageRow("view-timeline")?.syntax).toEqual([]);
    expect(coverageRow("animation-range")?.syntax).toEqual([]);
    expect(coverageRow("flex-flow")?.syntax).toEqual([]);
    expect(coverageRow("scroll-timeline-name")?.syntax).toEqual(["scroll-timeline-name:"]);
    expect(coverageRow("view-timeline-name")?.syntax).toEqual(["view-timeline-name:"]);
    expect(coverageRow("animation-range-start")?.syntax).toEqual(["animation-range-start:"]);
    expect(coverageRow("flex-direction")?.syntax).toEqual(["flex-direction:"]);
  });

  it("maps SVG color utilities to fill and stroke without claiming the draft color longhands", () => {
    expect(coverageRow("fill")?.relation).toEqual("alias");
    expect(coverageRow("fill")?.syntax).toEqual(["fill-color:"]);
    expect(coverageRow("stroke")?.relation).toEqual("alias");
    expect(coverageRow("stroke")?.syntax).toEqual(["stroke-color:"]);
    expect(coverageRow("fill-color")?.teacss).toEqual("unsupported");
    expect(coverageRow("fill-color")?.syntax).toEqual([]);
    expect(coverageRow("stroke-color")?.teacss).toEqual("unsupported");
    expect(coverageRow("stroke-color")?.syntax).toEqual([]);
  });
});
