import { describe, expect, it } from "bun:test";
import { metadataFor, storyDisplayName } from "./pageMetadata";

describe("vocabulary page metadata", () => {
  it("keeps stable stories unprefixed", () => {
    expect(metadataFor("typography", "text-align").tier).toEqual("stable");
    expect(storyDisplayName("typography", "text-align")).toEqual("text-align");
  });

  it("prefixes advanced stories in navigation", () => {
    expect(metadataFor("typography", "text-align-last").tier).toEqual("advanced");
    expect(storyDisplayName("typography", "text-align-last")).toEqual("advanced · text-align-last");
    expect(metadataFor("decorations", "text-stroke").kind).toEqual("shorthand");
    expect(metadataFor("decorations", "text-stroke").browserGate).toEqual("Non-standard WebKit-prefixed shorthand; confirm browser support before production use.");
    expect(storyDisplayName("decorations", "text-stroke")).toEqual("advanced · text-stroke");
  });

  it("prefixes experimental stories in navigation", () => {
    expect(metadataFor("typography", "text-group-align").tier).toEqual("experimental");
    expect(storyDisplayName("typography", "text-group-align")).toEqual("experimental · text-group-align");
  });
});
