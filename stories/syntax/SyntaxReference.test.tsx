import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoAuditModeProvider } from "../_shared/DemoCanvas";
import { SyntaxReference } from "./SyntaxReference";
import segments from "./segments.generated.json";

describe("SyntaxReference", () => {
  it("starts with Token reference without walkthrough examples", () => {
    const html = renderToStaticMarkup(<SyntaxReference />);

    expect(html.includes('data-examples-reference="open"')).toEqual(false);
    expect(html.includes("data-syntax-anatomy")).toEqual(false);
    expect(html.includes("data-demo-section-row")).toEqual(false);
    expect(html.includes("dc-sections")).toEqual(false);
    expect(html.includes('data-token-reference="collapsed"')).toEqual(true);
  });

  it("presents the grammar as a grouped reference", () => {
    const html = renderToStaticMarkup(
      <DemoAuditModeProvider mode="force-token-reference">
        <SyntaxReference />
      </DemoAuditModeProvider>,
    );

    expect(html.includes('data-syntax-reference-group="declarations"')).toEqual(true);
    expect(html.includes('data-syntax-reference-group="conditions"')).toEqual(true);
    expect(html.includes('data-syntax-reference-group="composition"')).toEqual(true);
    expect((html.match(/data-syntax-section=""/g) ?? []).length).toEqual(19);
    expect(html.includes('data-syntax-token="p:4"')).toEqual(true);
    expect(html.includes('aria-label="syntax color legend"')).toEqual(true);
  });

  it("renders tokenizer colors and layout entirely with TeaCSS utilities", () => {
    const html = renderToStaticMarkup(
      <DemoAuditModeProvider mode="force-token-reference">
        <SyntaxReference />
      </DemoAuditModeProvider>,
    );
    const tokens = segments.flatMap((section) => section.tokens.map((token) => token.text));

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("$syntax-property-color:#146de0")).toEqual(true);
    expect(html.includes("$syntax-property-color:#AFCEF6@dark")).toEqual(true);
    expect(html.includes("text-color:$syntax-property-color")).toEqual(true);
    expect(html.includes('data-token-reference="collapsed"')).toEqual(true);
    expect(tokens.includes("grid-columns:[1fr_2fr]")).toEqual(true);
    expect(tokens.includes("font-size:[var(--x)]")).toEqual(true);
    expect(tokens.includes("text-overflow:truncate")).toEqual(true);
    expect(tokens.includes("font-style:italic")).toEqual(true);
    expect(tokens.includes("grid-cols:[1fr_2fr]")).toEqual(false);
    expect(tokens.includes("text:[var(--x)]")).toEqual(false);
    expect(html.includes("$syntax-count-color:[color-mix(in_oklab,currentColor_68%,transparent)]")).toEqual(true);
  });

  it("keeps the generated reference in the original flat style", () => {
    const html = renderToStaticMarkup(
      <DemoAuditModeProvider mode="force-token-reference">
        <SyntaxReference />
      </DemoAuditModeProvider>,
    );
    const sectionClassName = html.match(/class="([^"]*)" data-syntax-section=""/)?.[1] ?? "";
    const tokenClassName = html.match(/class="([^"]*)" data-syntax-token="p:4"/)?.[1] ?? "";
    const total = segments.reduce((count, section) => count + section.tokens.length, 0);

    expect(html.includes('aria-label="Syntax reference totals"')).toEqual(false);
    expect(html.includes(`${total} generated examples across ${segments.length} grammar groups`)).toEqual(true);
    expect(sectionClassName.includes("radius:")).toEqual(false);
    expect(sectionClassName.includes("bg-color:$syntax-panel-background")).toEqual(false);
    expect(tokenClassName.includes("radius:")).toEqual(false);
    expect(tokenClassName.includes("bg-color:")).toEqual(false);
  });
});
