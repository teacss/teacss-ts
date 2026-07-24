import { describe, expect, it } from "bun:test";
import { metadataFor, storyDisplayName } from "./pageMetadata";

describe("vocabulary page metadata", () => {
  it("keeps stable stories unprefixed", () => {
    expect(metadataFor("typography", "text-align").tier).toEqual("stable");
    expect(storyDisplayName("typography", "text-align")).toEqual("text-align");
  });

  it("keeps advanced story names to their property in navigation", () => {
    expect(metadataFor("typography", "text-align-last").tier).toEqual("advanced");
    expect(storyDisplayName("typography", "text-align-last")).toEqual("text-align-last");
    expect(metadataFor("decorations", "text-stroke").kind).toEqual("shorthand");
    expect(metadataFor("decorations", "text-stroke").browserGate).toEqual("Non-standard WebKit-prefixed shorthand; confirm browser support before production use.");
    expect(storyDisplayName("decorations", "text-stroke")).toEqual("text-stroke");
  });

  it("keeps experimental story names to their property in navigation", () => {
    expect(metadataFor("typography", "text-group-align").tier).toEqual("experimental");
    expect(storyDisplayName("typography", "text-group-align")).toEqual("text-group-align");
  });

  it("labels draft property pages as experimental", () => {
    expect(metadataFor("scrolling", "scroll-marker-group").tier).toEqual("experimental");
    expect(metadataFor("scrolling", "scroll-target-group").tier).toEqual("experimental");
    expect(metadataFor("publishing", "column-height").tier).toEqual("experimental");
    expect(metadataFor("publishing", "column-wrap").tier).toEqual("experimental");
    expect(metadataFor("decorations", "text-decoration-skip-box").tier).toEqual("experimental");
    expect(metadataFor("decorations", "text-decoration-skip-self").tier).toEqual("experimental");
    expect(metadataFor("transitions", "view-transition-scope").tier).toEqual("experimental");
    expect(metadataFor("adjustments", "field-sizing").tier).toEqual("experimental");
  });

  it("labels draft values without demoting their stable property pages", () => {
    expect(metadataFor("transitions", "view-transition-name").tier).toEqual("stable");
    expect(metadataFor("transitions", "view-transition-name").tokenStatuses?.["view-transition-name:auto"]?.tier).toEqual("experimental");
    expect(metadataFor("adjustments", "appearance").tier).toEqual("stable");
    expect(metadataFor("adjustments", "appearance").tokenStatuses?.["appearance:base-select"]?.tier).toEqual("experimental");
    expect(metadataFor("adjustments", "caret-color").tier).toEqual("stable");
    expect(metadataFor("adjustments", "caret-color").tokenStatuses?.["caret-color:[black_white]"]?.tier).toEqual("experimental");
  });

  it("keeps directional focus and spatial navigation warnings distinct", () => {
    expect(metadataFor("navigations", "nav-left").browserGate).toEqual("CSS Basic UI Level 4 directional-focus navigation properties have limited browser support.");
    expect(metadataFor("navigations", "spatial-navigation-contain").browserGate).toEqual("CSS Spatial Navigation properties have limited browser support.");
  });
});
