import { describe, expect, it } from "bun:test";
import { renderDemo } from "@teacss/storybooks/testing";
import { w3cPropertyCoverageGroups } from "../../concepts/w3cPropertyCoverage";
import { BoxShadowDemo, ShadowDemo, TextShadowDemo } from "./ShadowDemo";

describe("shadow story presentation", () => {
  it("marks the current text-shadow spread and inset form as browser-gated", () => {
    const html = renderDemo(TextShadowDemo);

    expect(html.includes('data-support-property="text-shadow"')).toEqual(true);
    expect(html.includes('data-support-value="0 1px 2px 3px red inset"')).toEqual(true);
  });

  it("keeps high-blur elevation samples separated", () => {
    const html = renderDemo(ShadowDemo);

    expect(html.includes("gap-column:[72px] gap-row:[64px] p:[32px]")).toEqual(true);
  });

  it("teaches box-shadow as a whole-surface value or reset", () => {
    const html = renderDemo(BoxShadowDemo);

    expect(html.includes("box-shadow:[0_12px_28px_#00000033]")).toEqual(true);
    expect(html.includes("box-shadow:$boxShadow")).toEqual(true);
    expect(html.includes("box-shadow:initial")).toEqual(true);
    expect(html.includes("box-shadow:none")).toEqual(true);
    expect(html.includes("clear the complete surface, including shadow outlines")).toEqual(true);
    expect(html.includes("shadow:none and inset-shadow:none clear only their respective slots")).toEqual(true);
    expect(html.includes("shadow:3x inset-shadow:1x shadow-outline-width:2 shadow-outline-color:primary-900")).toEqual(true);
    expect(html.includes("box-shadow:1x")).toEqual(false);
  });

  it("describes the supported box-shadow shorthand and draft longhands accurately", () => {
    const borders = w3cPropertyCoverageGroups.find((group) => group.module === "css-borders-4");
    const shorthand = borders?.rows.find((row) => row.property === "box-shadow");
    const blur = borders?.rows.find((row) => row.property === "box-shadow-blur");
    const color = borders?.rows.find((row) => row.property === "box-shadow-color");
    const offset = borders?.rows.find((row) => row.property === "box-shadow-offset");
    const position = borders?.rows.find((row) => row.property === "box-shadow-position");
    const spread = borders?.rows.find((row) => row.property === "box-shadow-spread");

    expect(shorthand?.teacss).toEqual("supported");
    expect(shorthand?.syntax).toEqual(["box-shadow:"]);
    expect(blur?.teacss).toEqual("planned");
    expect(color?.teacss).toEqual("planned");
    expect(offset?.teacss).toEqual("planned");
    expect(position?.teacss).toEqual("planned");
    expect(spread?.teacss).toEqual("planned");
    expect(offset?.syntax).toEqual([]);
    expect(color?.syntax).toEqual([]);
    expect(shorthand?.note.includes("whole-surface escape")).toEqual(true);
    expect(shorthand?.note.includes("`box-shadow:none`")).toEqual(true);
    expect(offset?.note.includes("Use `shadow:` with a complete value today")).toEqual(true);
  });
});
