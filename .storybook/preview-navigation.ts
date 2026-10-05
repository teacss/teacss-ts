export function hasStorybookManager(previewWindow: Pick<Window, "frameElement" | "parent">): boolean {
  try {
    const frame = previewWindow.frameElement;
    // Storybook owns this iframe inside its preview wrapper. An ordinary embed
    // has a parent too, but no manager to handle SELECT_STORY navigation.
    return frame?.id === "storybook-preview-iframe" && Boolean(previewWindow.parent.document.getElementById("storybook-preview-wrapper")?.contains(frame));
  } catch {
    // Cross-origin embeds cannot inspect the parent; use the real link instead.
    return false;
  }
}
