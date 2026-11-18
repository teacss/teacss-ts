import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, relative } from "node:path";
import { type LearningDefinition, learningCode, normalizeLearningArgs } from "@teacss/storybooks/learning";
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
const ROOT = `${import.meta.dir}/../..`;
const PRESET = `${ROOT}/packages-presets/preset-official/src`;
/** The prose page shows the classes of the preset's article module. */
const PRESET_MODULE: Record<string, string> = { "components/prose": "components/article" };

async function pageClasses(page: string): Promise<string[]> {
  const module = await import(`${PRESET}/${PRESET_MODULE[page] ?? page}.ts`);
  return Object.entries(module)
    .filter(([name]) => name.endsWith("Shortcuts"))
    .flatMap(([, shortcuts]) => (shortcuts as [unknown][]).map(([name]) => name))
    .filter((name): name is string => typeof name === "string");
}

function parseUsage(text: string, classes: readonly string[], label: string): Record<string, string> {
  let usage: unknown;
  try {
    usage = JSON.parse(text);
  } catch (error) {
    throw new Error(`${label}: not valid JSON: ${(error as Error).message}`);
  }
  if (usage === null || typeof usage !== "object" || Array.isArray(usage)) throw new Error(`${label}: not an object of class names and sentences`);
  const entries = usage as Record<string, unknown>;
  const problems: string[] = [];
  for (const name of classes) {
    const sentence = entries[name];
    if (sentence === undefined) problems.push(`no usage for ${name}`);
    else if (typeof sentence !== "string" || !/^\S.*\.$/u.test(sentence) || /[.!?]\s/u.test(sentence)) problems.push(`the usage of ${name} is not one sentence that ends with a full stop`);
  }
  for (const name of Object.keys(entries)) if (!classes.includes(name)) problems.push(`${name} is not a class of this page`);
  if (problems.length) throw new Error(problems.map((problem) => `${label}: ${problem}`).join("\n"));
  return entries as Record<string, string>;
}

describe("Official class usage", () => {
  it("says when to use every class of every page, and nothing else", async () => {
    const errors: string[] = [];
    for (const story of pages) {
      const page = `${basename(dirname(story))}/${basename(story, ".stories.tsx")}`;
      const file = story.replace(/\.stories\.tsx$/u, ".usage.json");
      const label = relative(ROOT, file);
      if (!existsSync(file)) {
        errors.push(`${label}: missing; it says when to use each class of ${page}`);
        continue;
      }
      try {
        parseUsage(readFileSync(file, "utf8"), await pageClasses(page), label);
      } catch (error) {
        errors.push((error as Error).message);
      }
    }
    for (const file of new Glob("{commons,components}/*.usage.json").scanSync({ cwd: import.meta.dir, absolute: true })) {
      if (!existsSync(file.replace(/\.usage\.json$/u, ".stories.tsx"))) errors.push(`${relative(ROOT, file)}: no Official page`);
    }
    expect(errors).toEqual([]);
  });

  it("rejects a usage file that is not one sentence per class of the page", () => {
    const classes = ["badge", "badge--link"];
    expect(parseUsage('{"badge":"A status label.","badge--link":"A linked badge."}', classes, "badge.usage.json")).toEqual({ badge: "A status label.", "badge--link": "A linked badge." });
    expect(() => parseUsage("{", classes, "badge.usage.json")).toThrow("badge.usage.json: not valid JSON");
    expect(() => parseUsage('["badge"]', classes, "badge.usage.json")).toThrow("badge.usage.json: not an object");
    expect(() => parseUsage('{"badge":"A status label."}', classes, "badge.usage.json")).toThrow("badge.usage.json: no usage for badge--link");
    expect(() => parseUsage('{"badge":"A status label.","badge--link":"A linked badge.","btn":"A button."}', classes, "badge.usage.json")).toThrow("badge.usage.json: btn is not a class of this page");
    expect(() => parseUsage('{"badge":"A status label. Short.","badge--link":"A linked badge."}', classes, "badge.usage.json")).toThrow("the usage of badge is not one sentence");
    expect(() => parseUsage('{"badge":"A status label","badge--link":"A linked badge."}', classes, "badge.usage.json")).toThrow("the usage of badge is not one sentence");
    expect(() => parseUsage('{"badge":" A status label.","badge--link":"A linked badge."}', classes, "badge.usage.json")).toThrow("the usage of badge is not one sentence");
  });
});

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
      for (const scene of Object.keys(definition.scenes)) {
        scenes++;
        const args = normalizeLearningArgs(definition, { scene });
        const code = learningCode(definition, args);
        expect(code).not.toBe("");
        expect(code).not.toContain("VariantGrid");
      }
      expect(definition.rules).toBeUndefined();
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
    expect(html.indexOf("data-official-classes")).toBeLessThan(html.indexOf("data-learning-workbench"));
    expect(html).toContain("When to use");
    expect(html).toContain("The main action of a task; one per task.");
    expect(html).not.toContain("Generated CSS");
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
