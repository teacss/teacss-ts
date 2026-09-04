import { describe, expect, it } from "bun:test";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { BorderSpacingDemo } from "./TablesDemo";

describe("BorderSpacingDemo", () => {
  it("keeps the generated reference collapsed until requested", () => {
    const html = renderStoryNode(<BorderSpacingDemo />);

    expect(html.includes('data-border-spacing-token-reference=""')).toEqual(false);
    expect(html.includes('data-token-reference="collapsed"')).toEqual(true);
    expect(html.includes('data-family="border-spacing"')).toEqual(false);
  });
});
