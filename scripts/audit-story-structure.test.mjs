import { describe, expect, it } from "bun:test";
import { auditStoryStructure, inspectShortcutStory } from "./audit-story-structure.mjs";

describe("Story structure audit", () => {
  it("covers the complete four-group Storybook source tree", () => {
    const audit = auditStoryStructure();

    expect(audit.summary).toEqual({ groups: 4, stories: 109, shortcuts: 61, standard: 37, testFiles: 49 });
    expect(audit.issues).toEqual([]);
  });

  it("reports shortcut metadata that drifts from the filename", () => {
    const issues = inspectShortcutStory(
      "stories/shortcut/components/file-input.stories.tsx",
      `
        const meta = preview.meta({
          title: "shortcut/file",
          component: VariantGrid,
          args: { rows },
        });
        export const File = meta.story({ name: "file" });
      `,
    );

    expect(issues).toEqual(["stories/shortcut/components/file-input.stories.tsx: title must be shortcut/components", "stories/shortcut/components/file-input.stories.tsx: export must be FileInput", "stories/shortcut/components/file-input.stories.tsx: story name must be file-input"]);
  });

  it("groups commons stories under one shared sidebar title", () => {
    const issues = inspectShortcutStory("stories/shortcut/commons/accessibility.stories.tsx", ["const meta = preview.meta({", '  title: "shortcut/commons",', "  component: VariantGrid,", "  args: { rows },", "});", 'export const Accessibility = meta.story({ name: "accessibility" });'].join("\n"));

    expect(issues).toEqual([]);
  });

  it("groups component stories under one shared sidebar title", () => {
    const issues = inspectShortcutStory("stories/shortcut/components/file-input.stories.tsx", ["const meta = preview.meta({", '  title: "shortcut/components",', "  component: VariantGrid,", "  args: { rows },", "});", 'export const FileInput = meta.story({ name: "file-input" });'].join("\n"));

    expect(issues).toEqual([]);
  });
});
