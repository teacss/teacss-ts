import { describe, expect, it } from "bun:test";
import { auditStoryStructure, inspectShortcutStory } from "./audit-story-structure.mjs";

describe("Story structure audit", () => {
  it("covers the complete four-group Storybook source tree", () => {
    const audit = auditStoryStructure();

    expect(audit.summary).toEqual({ groups: 4, stories: 114, shortcuts: 66, standard: 37, testFiles: 49 });
    expect(audit.issues).toEqual([]);
  });

  it("reports shortcut metadata that drifts from the filename", () => {
    const issues = inspectShortcutStory(
      "stories/shortcuts/components/file-input.stories.tsx",
      `
        const meta = preview.meta({
          title: "shortcuts/file",
          component: VariantGrid,
          args: { rows },
        });
        export const File = meta.story({ name: "file" });
      `,
    );

    expect(issues).toEqual(["stories/shortcuts/components/file-input.stories.tsx: title must be shortcuts/components", "stories/shortcuts/components/file-input.stories.tsx: export must be FileInput", "stories/shortcuts/components/file-input.stories.tsx: story name must be file-input"]);
  });

  it("groups commons stories under one shared sidebar title", () => {
    const issues = inspectShortcutStory("stories/shortcuts/commons/accessibility.stories.tsx", ["const meta = preview.meta({", '  title: "shortcuts/commons",', "  component: VariantGrid,", "  args: { rows },", "});", 'export const Accessibility = meta.story({ name: "accessibility" });'].join("\n"));

    expect(issues).toEqual([]);
  });

  it("groups component stories under one shared sidebar title", () => {
    const issues = inspectShortcutStory("stories/shortcuts/components/file-input.stories.tsx", ["const meta = preview.meta({", '  title: "shortcuts/components",', "  component: VariantGrid,", "  args: { rows },", "});", 'export const FileInput = meta.story({ name: "file-input" });'].join("\n"));

    expect(issues).toEqual([]);
  });
});
