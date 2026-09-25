import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { DemoAuditModeProvider } from "@teacss/storybooks/standard/DemoCanvas";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { ConditionsReference } from "./ConditionsReference";

const walkthroughToken = "bg-color:red-500@group-hover@hover@md";
const walkthroughCss = "@media (min-width: 1024px){[data-css-group]:hover .bg-color\\:red-500\\@group-hover\\@hover\\@md:hover{background-color:var(--color-red-500);}}";
const languageCss = '.p\\:10\\@lang-zh-CN:is(:where(html:root)[lang="zh-cn" i],:where(html:root)[lang="zh-cn" i] *){padding:calc(var(--spacing) * 10);}';

describe("ConditionsReference", () => {
  it("parses one complete utility from token parts through normalized output", () => {
    const html = renderStoryNode(<ConditionsReference />);

    expect(html.includes('data-condition-anatomy=""')).toEqual(true);
    expect(html.includes('data-condition-part="property"')).toEqual(true);
    expect(html.includes('data-condition-part="value"')).toEqual(true);
    expect(html.includes('data-condition-value="group-hover"')).toEqual(true);
    expect(html.includes('data-condition-value="hover"')).toEqual(true);
    expect(html.includes('data-condition-value="md"')).toEqual(true);
    expect(html.includes('data-condition-resolution-role="prefix"')).toEqual(true);
    expect(html.includes('data-condition-resolution-role="suffix"')).toEqual(true);
    expect(html.includes('data-condition-resolution-role="parent"')).toEqual(true);
    expect(html.includes('data-condition-normalized-selector="[data-css-group]:hover &amp;:hover"')).toEqual(true);
    expect(html.includes(`data-condition-generated-css="${walkthroughCss}"`)).toEqual(true);
    expect(html.includes("classed subject")).toEqual(true);
    expect(html.includes("as the styled element")).toEqual(false);
  });

  it("keeps the displayed walkthrough aligned with the real standard generator", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const result = await generator.generate(walkthroughToken, { minify: true, preflights: false });

    expect(result.css).toEqual(walkthroughCss);
  });

  it("teaches exact root language and shows the generated selector without mutating page state", async () => {
    const html = renderStoryNode(<ConditionsReference />);
    const generator = await createGenerator({ presets: [presetStandard()] });
    const result = await generator.generate("p:10@lang-zh-CN", { minify: true, preflights: false });

    expect(result.css).toEqual(languageCss);
    expect(html.includes('data-condition-root-language=""')).toEqual(true);
    expect(html.includes('aria-labelledby="condition-language-heading"')).toEqual(true);
    expect(html.includes("html:root[lang]")).toEqual(true);
    expect(html.includes("It does not match")).toEqual(true);
    expect(html.includes("@lang-zh")).toEqual(true);
    expect(html.includes("without regeneration or preflight")).toEqual(true);
    expect(html.includes("cn ignores ASCII language-tag case when comparing conditions")).toEqual(true);
    expect(html.includes("@lang-zh-cn")).toEqual(true);
    expect(html.includes("@lang-zh-CN")).toEqual(true);
    expect(html.includes("@lang-zh-Hans")).toEqual(true);
    expect(html.includes("Language tags ignore ASCII case")).toEqual(true);
    expect(html.includes("Distinct complete tags never merge")).toEqual(true);
    expect(html.includes(`data-condition-language-css="${languageCss.replaceAll('"', "&quot;")}"`)).toEqual(true);
    expect(html.includes('<html lang="zh-CN">')).toEqual(false);
  });

  it("groups visible examples by CSS condition family instead of generated selector role", () => {
    const html = renderStoryNode(<ConditionsReference />);

    expect(html.includes('data-condition-learning-path=""')).toEqual(true);
    expect(html.includes('data-condition-learning-step="families"')).toEqual(true);
    expect(html.includes('data-condition-learning-step="compile"')).toEqual(true);
    expect(html.includes('data-condition-learning-step="selector"')).toEqual(true);
    expect(html.includes('data-condition-learning-step="guardrails"')).toEqual(true);
    expect(/data-condition-learning-path="">\s*<article[^>]*data-condition-learning-step="families"/.test(html)).toEqual(true);
    expect(html.indexOf('data-condition-learning-step="families"') < html.indexOf('data-condition-learning-step="compile"')).toEqual(true);
    expect(html.indexOf('data-condition-learning-step="compile"') < html.indexOf('data-condition-learning-step="selector"')).toEqual(true);
    expect(html.indexOf('data-condition-learning-step="selector"') < html.indexOf('data-condition-learning-step="guardrails"')).toEqual(true);
    expect(html.includes('data-demo-section-row=""')).toEqual(false);
    expect(html.includes('aria-label="Condition families"')).toEqual(true);
    expect(html.includes('data-condition-family="pseudo-class"')).toEqual(true);
    expect(html.includes('data-condition-family="pseudo-element"')).toEqual(true);
    expect(html.includes('data-condition-family="selector"')).toEqual(true);
    expect(html.includes('data-condition-family="query"')).toEqual(true);
    expect((html.match(/data-condition-family-input=/g) ?? []).length).toEqual(4);
    expect((html.match(/data-condition-family-output=/g) ?? []).length).toEqual(4);
    expect((html.match(/>TeaCSS condition</g) ?? []).length).toEqual(4);
    expect((html.match(/>CSS effect</g) ?? []).length).toEqual(4);
    expect(/<h5[^>]*>Pseudo-classes/.test(html)).toEqual(true);
    expect(/<h5[^>]*>Pseudo-elements/.test(html)).toEqual(true);
    expect(/<h5[^>]*>Selector conditions/.test(html)).toEqual(true);
    expect(/<h5[^>]*>Query &amp; at-rule conditions/.test(html)).toEqual(true);
    expect(html.includes("Combining conditions")).toEqual(true);
    expect(html.includes('aria-label="Condition resolver effects"')).toEqual(false);
    expect(html.includes(">Subject suffix<")).toEqual(false);
    expect(html.includes(">Context prefix<")).toEqual(false);
    expect(html.includes(">Parent wrapper<")).toEqual(false);
  });

  it("distinguishes target state from subject state and documents composition boundaries", () => {
    const html = renderStoryNode(<ConditionsReference />);

    expect(html.includes('data-condition-target-compare=""')).toEqual(true);
    expect(html.includes('aria-labelledby="condition-target-comparison-title"')).toEqual(true);
    expect(html.includes('id="condition-target-comparison-title"')).toEqual(true);
    expect(html.includes('data-condition-state-owner="target"')).toEqual(true);
    expect(html.includes('data-condition-state-owner="subject"')).toEqual(true);
    expect(html.includes("Target owns :hover")).toEqual(true);
    expect(html.includes("Subject owns :hover")).toEqual(true);
    expect(html.includes("@&gt;li:hover")).toEqual(true);
    expect(html.includes("@&gt;li@hover")).toEqual(true);
    expect(html.includes("&amp; &gt; li:hover")).toEqual(true);
    expect(html.includes("&amp;:hover &gt; li")).toEqual(true);
    expect(html.includes("Every condition must match")).toEqual(true);
    expect(html.includes("Unknown conditions emit no CSS")).toEqual(true);
    expect(html.includes("At most one pseudo-element")).toEqual(true);
    expect(html.includes("Negation is defined for subject conditions and query wrappers")).toEqual(true);
  });

  it("provides a deterministic keyboard-operable relation demo", () => {
    const html = renderStoryNode(<ConditionsReference />);

    expect(html.includes('aria-labelledby="condition-relation-heading"')).toEqual(true);
    expect(html.includes('aria-describedby="condition-relation-description"')).toEqual(true);
    expect(html.includes('id="condition-relation-heading"')).toEqual(true);
    expect(html.includes('id="condition-relation-description"')).toEqual(true);
    expect(html.includes("[data-css-group][data-active] &amp;")).toEqual(true);
    expect(/<button(?=[^>]*data-condition-toggle="")(?=[^>]*aria-controls="condition-relation-result")(?=[^>]*aria-describedby="condition-relation-status")[^>]*>/.test(html)).toEqual(true);
    expect(/<span(?=[^>]*id="condition-relation-status")(?=[^>]*aria-live="polite")[^>]*>/.test(html)).toEqual(true);
    expect(/<section(?=[^>]*id="condition-relation-result")(?=[^>]*aria-labelledby="condition-relation-result-title")[^>]*>/.test(html)).toEqual(true);
    expect(/<button(?=[^>]*data-condition-toggle="")(?=[^>]*type="button")(?=[^>]*aria-pressed="false")[^>]*>/.test(html)).toEqual(true);
    expect(html.includes('aria-live="polite"')).toEqual(true);
    expect(html.includes('data-condition-relation-state="inactive"')).toEqual(true);
    expect(html.includes("bg-color:$color-foreground@group-data-active")).toEqual(true);
    expect(html.includes("text-color:$color-background@group-data-active")).toEqual(true);
    expect(html.includes("border-color:$color-foreground@group-data-active")).toEqual(true);
    expect(html.includes("text-color:white@group-data-active")).toEqual(false);
  });

  it("groups the reference by condition family and labels each compiled output", () => {
    const html = renderStoryNode(
      <DemoAuditModeProvider mode="force-token-reference">
        <ConditionsReference />
      </DemoAuditModeProvider>,
    );

    expect(html.includes('data-condition-reference=""')).toEqual(true);
    expect(html.includes('data-condition-reference-family="pseudo-class"')).toEqual(true);
    expect(html.includes('data-condition-reference-family="pseudo-element"')).toEqual(true);
    expect(html.includes('data-condition-reference-family="selector"')).toEqual(true);
    expect(html.includes('data-condition-reference-family="query"')).toEqual(true);
    expect(html.includes("<dl")).toEqual(true);
    expect(html.includes("<dt")).toEqual(true);
    expect(html.includes("<dd")).toEqual(true);
    expect(html.includes('data-condition-effect="suffix"')).toEqual(true);
    expect(html.includes('data-condition-effect="prefix"')).toEqual(true);
    expect(html.includes('data-condition-effect="target"')).toEqual(true);
    expect(html.includes('data-condition-effect="pseudo-element"')).toEqual(true);
    expect(html.includes('data-condition-effect="parent"')).toEqual(true);
    expect(html.includes('data-condition-effect="relative-selector"')).toEqual(false);
    expect(html.includes("content before it contributes a prefix; content after it contributes a suffix")).toEqual(true);
    expect(html.includes("All named standard conditions plus representative parameterized patterns")).toEqual(true);
    expect(html.includes("<h4")).toEqual(true);
  });

  it("keeps the Story authored with TeaCSS utilities and source-scannable live classes", () => {
    const html = renderStoryNode(<ConditionsReference />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(' style="')).toEqual(false);
    expect(html.includes('data-source="')).toEqual(true);
    expect(html.includes("bg-color:$color-foreground@group-data-active")).toEqual(true);
  });
});
