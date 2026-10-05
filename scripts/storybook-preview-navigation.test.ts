import { describe, expect, it } from "bun:test";
import { hasStorybookManager } from "../.storybook/preview-navigation";

function previewEnvironment(frameId: string | null, insideManager: boolean): Pick<Window, "frameElement" | "parent"> {
  const frame = frameId === null ? null : ({ id: frameId } as Element);
  const wrapper = { contains: (element: Element) => insideManager && element === frame };
  const parent = { document: { getElementById: (id: string) => (id === "storybook-preview-wrapper" ? wrapper : null) } } as unknown as Window;
  return { frameElement: frame, parent };
}

describe("preview navigation environment", () => {
  it("recognizes the manager's actual preview frame", () => {
    expect(hasStorybookManager(previewEnvironment("storybook-preview-iframe", true))).toBe(true);
  });

  it("keeps standalone previews and ordinary embeds on their real links", () => {
    expect(hasStorybookManager(previewEnvironment(null, false))).toBe(false);
    expect(hasStorybookManager(previewEnvironment("ordinary-embed", false))).toBe(false);
    expect(hasStorybookManager(previewEnvironment("storybook-preview-iframe", false))).toBe(false);
    expect(hasStorybookManager(previewEnvironment("unrelated-frame", true))).toBe(false);
  });

  it("falls back safely when an embed cannot access its parent document", () => {
    const environment = previewEnvironment("storybook-preview-iframe", true);
    Object.defineProperty(environment, "parent", {
      get() {
        throw new DOMException("Blocked by same-origin policy", "SecurityError");
      },
    });
    expect(hasStorybookManager(environment)).toBe(false);
  });
});
