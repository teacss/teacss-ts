import { describe, expect, it } from "bun:test";
import { type LearningDefinition, learningCode, learningCss, normalizeLearningArgs } from "@teacss/storybooks/learning";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { Glob } from "bun";
import { Specimen } from "../../packages-integrations/storybooks/src/Specimen";
import { Media } from "./commons/media.stories";
import { Btn } from "./components/btn.stories";
import { Dropdown } from "./components/dropdown.stories";
import { Prose } from "./components/prose.stories";
import { Range } from "./components/range.stories";
import { officialStory, portableOfficialCode } from "./officialLearning";

const pages = [...new Glob("{commons,components}/*.stories.tsx").scanSync({ cwd: import.meta.dir, absolute: true })].sort();

describe("Official in-page learning", () => {
  it("keeps all 72 leaves and only serializable page state", async () => {
    expect(pages).toHaveLength(72);
    let scenes = 0;
    for (const page of pages) {
      const module = await import(page);
      const story = Object.values(module).find((item: any) => item?._tag === "Story") as typeof Btn;
      expect(story).toBeDefined();
      const input = story.meta.input;
      expect(input.args).not.toHaveProperty("rows");
      expect(input.args).not.toHaveProperty("title");
      const definition = input.parameters?.learning as LearningDefinition | undefined;
      if (!definition) {
        expect(input.parameters?.teacssLearning).toEqual({ controls: false, code: false, interactions: false });
        continue;
      }
      expect(JSON.parse(JSON.stringify(input.args))).toEqual({ scene: definition.defaultScene });
      for (const [scene, descriptor] of Object.entries(definition.scenes)) {
        scenes++;
        const args = normalizeLearningArgs(definition, { scene });
        const code = learningCode(definition, args);
        expect(code).not.toBe("");
        expect(code).not.toContain("VariantGrid");
        for (const token of descriptor.tokens(args)) expect(definition.rules?.[token]).toBeString();
        expect(learningCss(definition, args)).not.toContain("Rule unavailable");
      }
    }
    expect(scenes).toBeGreaterThan(250);
  });

  it("keeps the button specimens without duplicating the active DOM", () => {
    const definition = Btn.meta.input.parameters?.learning as LearningDefinition;
    expect(Object.keys(definition.scenes)).toEqual([
      "btn--primary",
      "btn--outline",
      "btn--neutral",
      "btn--minimal",
      "btn--general",
      "btn--success",
      "btn--warning",
      "btn--failure",
      "large",
      "loading",
      "solid-button",
      "outline-button",
      "anchor",
      "labelled-icon",
      "icon-only",
      "pressed",
      "disabled",
      "aria-disabled",
      "press-color",
      "compact",
      "btn-spinner-inline",
    ]);
    const page = Btn.meta.input.render?.({ scene: "disabled" }, {} as never);
    const html = renderStoryNode(page);
    expect(html.match(/>Upload file<\/button>/gu)).toHaveLength(1);
    expect(html).toContain("Save changes");
    expect(html).toContain("This example is shown in Try it above.");
    expect(html).toContain('data-learning-workbench="official-components--btn"');
    const disabledCode = learningCode(definition, { scene: "aria-disabled" });
    expect(disabledCode).toContain('aria-disabled="true"');
    expect(disabledCode).toContain("event.preventDefault()");
    expect(disabledCode).not.toContain("blockActivation");
    expect(learningCode(definition, { scene: "labelled-icon" })).toContain('import { SettingsIcon } from "lucide-react"');
  });

  it("honors a complete scene source before rejecting a private component", () => {
    function LocalExample() {
      return <button type="button">Save draft</button>;
    }
    const source = 'export function LocalExample() { return <button type="button">Save draft</button>; }';
    const story = officialStory(
      "test--source",
      [
        {
          label: "live",
          specimens: [
            <Specimen code={source}>
              <LocalExample />
            </Specimen>,
          ],
        },
      ],
      ["live"],
      {},
      "live",
      { live: { code: () => source, tokens: () => [] } },
    );
    expect("learning" in story.parameters).toBe(true);
    if ("learning" in story.parameters) expect(learningCode(story.parameters.learning, { scene: "live" })).toBe(source);
  });

  it("starts the loading example with an available action and no spinner", () => {
    const definition = Btn.meta.input.parameters?.learning as LearningDefinition;
    const html = renderStoryNode(definition.scenes.loading.render({}));
    expect(html).not.toContain('aria-busy="true"');
    expect(html).not.toContain('class="btn-spinner"');
  });

  it("does not advertise an unimportable private component as consumer code", () => {
    expect(portableOfficialCode("<CalendarDemo />")).toBeUndefined();
    expect(portableOfficialCode("<div><LiveModal /></div>")).toBeUndefined();
    expect(portableOfficialCode("<button><SettingsIcon /></button>")).toContain('from "lucide-react"');
    expect(portableOfficialCode("<button onClick={missingHandler}>Action</button>")).toBeUndefined();
  });

  it("keeps nested article demos from mounting extra active workbenches", () => {
    const page = Prose.meta.input.render?.({}, {} as never);
    const html = renderStoryNode(page);
    expect(html.match(/data-learning-workbench=/gu)).toHaveLength(1);
    expect(html).toContain('data-article-template=""');
    expect(html).toContain('data-article-chinese="hans"');
    expect(html).toContain('data-article-chinese="hant"');
  });

  it("includes required parent geometry and standalone keyboard handlers", () => {
    const media = Media.meta.input.parameters?.learning as LearningDefinition;
    expect(learningCode(media, { scene: "media-cover" })).toContain('className="inline-size:32 block-size:24"');
    for (const story of [Dropdown, Range]) {
      const definition = story.meta.input.parameters?.learning as LearningDefinition;
      const code = Object.keys(definition.scenes)
        .map((scene) => learningCode(definition, { scene }))
        .join("\n");
      expect(code).not.toMatch(/on\w+=\{(?:on\w+|closeDropdownOnEscape)\}/u);
      expect(code).toContain("event.preventDefault()");
    }
  });
});
