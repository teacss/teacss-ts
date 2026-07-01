import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { GeneratedRuleGuidanceSection } from "./GeneratedRuleGuidanceSection";
import type { GeneratedVocabTable } from "./generatedGuidance";

const table: GeneratedVocabTable = {
  "box-sizing": [
    { class: "box-sizing:border", css: "box-sizing:border-box;" },
    { class: "border-box", css: "box-sizing:border-box;" },
  ],
};

test("GeneratedRuleGuidanceSection builds beginner guidance from a generated vocab table", () => {
  const explicitGuidance = "box-sizing:border maps from border.";
  const html = renderToStaticMarkup(
    <GeneratedRuleGuidanceSection table={table} property="box-sizing" note="Choose whether padding and border count inside sizing." bareGroupTitle="bare values" guidance={(value, className) => `${className} maps from ${value}.`}>
      <div>visual sample</div>
    </GeneratedRuleGuidanceSection>,
  );

  expect(html).toContain("box-sizing:");
  expect(html).toContain("Choose whether padding and border count inside sizing.");
  expect(html).toContain('aria-label="Description"');
  expect(html).toContain(`data-token="box-sizing:border"`);
  expect(html).toContain(`data-token="border-box"`);
  expect(html).toContain(`data-explain="${explicitGuidance}"`);
  expect(html.split(explicitGuidance).length - 1).toBe(1);
  expect(html).toContain("border-box maps from border-box.");
  expect(html).toContain("bare values");
  expect(html).toContain("visual sample");
});
