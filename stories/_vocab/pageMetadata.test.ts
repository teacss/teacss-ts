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
});
