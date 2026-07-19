import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoAuditModeProvider } from "../_shared/DemoCanvas";
import { SyntaxReference } from "./SyntaxReference";
import segments from "./segments.generated.json";

describe("SyntaxReference", () => {
  it("presents the grammar as an ordered walkthrough and grouped reference", () => {
    const html = renderToStaticMarkup(
      <DemoAuditModeProvider mode="force-token-reference">
        <SyntaxReference />
      </DemoAuditModeProvider>,
    );
    const declarationIndex = html.indexOf('data-syntax-anatomy="declaration"');
    const conditionsIndex = html.indexOf('data-syntax-anatomy="condition-chain"');
    const groupIndex = html.indexOf('data-syntax-anatomy="variant-group"');

    expect(declarationIndex >= 0).toEqual(true);
    expect(conditionsIndex > declarationIndex).toEqual(true);
    expect(groupIndex > conditionsIndex).toEqual(true);
    expect(html.includes('data-syntax-fragment="{p:4"')).toEqual(true);
    expect(html.includes('data-syntax-fragment=";text-color:red-500}"')).toEqual(true);
    expect(html.includes('data-syntax-fragment="@hover"')).toEqual(true);
    expect(html.includes('data-syntax-reference-group="declarations"')).toEqual(true);
    expect(html.includes('data-syntax-reference-group="conditions"')).toEqual(true);
    expect(html.includes('data-syntax-reference-group="composition"')).toEqual(true);
    expect((html.match(/data-syntax-section=""/g) ?? []).length).toEqual(19);
    expect(html.includes('data-syntax-token="p:4"')).toEqual(true);
    expect(html.includes('aria-label="syntax color legend"')).toEqual(true);
  });

  it("renders tokenizer colors and layout entirely with TeaCSS utilities", () => {
    const html = renderToStaticMarkup(<SyntaxReference />);
    const tokens = segments.flatMap((section) => section.tokens.map((token) => token.text));

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("$syntax-property-color:#146de0")).toEqual(true);
    expect(html.includes("$syntax-property-color:#AFCEF6@dark")).toEqual(true);
    expect(html.includes("text-color:$syntax-property-color")).toEqual(true);
    expect(html.includes('data-token-reference="collapsed"')).toEqual(true);
    expect(html.includes("box-sizing:border-box d:block max-w:full overflow-x:auto")).toEqual(true);
    expect(tokens.includes("grid-columns:[1fr_2fr]")).toEqual(true);
    expect(tokens.includes("font-size:[var(--x)]")).toEqual(true);
    expect(tokens.includes("text-overflow:truncate")).toEqual(true);
    expect(tokens.includes("font-style:italic")).toEqual(true);
    expect(tokens.includes("grid-cols:[1fr_2fr]")).toEqual(false);
    expect(tokens.includes("text:[var(--x)]")).toEqual(false);
    expect(html.includes("$syntax-count-color:[color-mix(in_oklab,currentColor_68%,transparent)]")).toEqual(true);
  });
});
