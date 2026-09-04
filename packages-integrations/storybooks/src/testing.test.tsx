import { describe, expect, it } from "bun:test";
import { renderStoryNode } from "./testing";

describe("Storybook test rendering", () => {
  it("renders composed story nodes through the shared server boundary", () => {
    const html = renderStoryNode(
      <section>
        <strong>Shared renderer</strong>
      </section>,
    );

    expect(html).toEqual("<section><strong>Shared renderer</strong></section>");
  });
});
