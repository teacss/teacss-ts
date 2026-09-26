import { describe, expect, it } from "bun:test";
import { auditStoryStructure, inspectOfficialStory } from "./audit-story-structure.mjs";

describe("Story structure audit", () => {
  it("covers the complete four-group Storybook source tree", () => {
    const audit = auditStoryStructure();

    expect(audit.summary).toEqual({ groups: 4, stories: 115, official: 66, standard: 37, testFiles: 56 });
    expect(audit.issues).toEqual([]);
  });

  it("reports official preset story metadata that drifts from the filename", () => {
    const issues = inspectOfficialStory(
      "stories/official/components/file-input.stories.tsx",
      `
        const meta = preview.meta({
          title: "official/file",
          component: VariantGrid,
          args: { rows },
        });
        export const File = meta.story({ name: "file" });
      `,
    );

    expect(issues).toEqual(["stories/official/components/file-input.stories.tsx: title must be official/components", "stories/official/components/file-input.stories.tsx: export must be FileInput", "stories/official/components/file-input.stories.tsx: story name must be file-input"]);
  });

  it("groups commons stories under one shared sidebar title", () => {
    const issues = inspectOfficialStory("stories/official/commons/accessibility.stories.tsx", ["const meta = preview.meta({", '  title: "official/commons",', "  component: VariantGrid,", "  args: { rows },", "});", 'export const Accessibility = meta.story({ name: "accessibility" });'].join("\n"));

    expect(issues).toEqual([]);
  });

  it("groups component stories under one shared sidebar title", () => {
    const issues = inspectOfficialStory("stories/official/components/file-input.stories.tsx", ["const meta = preview.meta({", '  title: "official/components",', "  component: VariantGrid,", "  args: { rows },", "});", 'export const FileInput = meta.story({ name: "file-input" });'].join("\n"));

    expect(issues).toEqual([]);
  });
});
