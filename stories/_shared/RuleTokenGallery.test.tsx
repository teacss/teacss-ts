import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SYNTAX_COLOR_VARS } from "../syntax/syntaxColors";
import { DemoCanvas, RuleReferenceProvider } from "./DemoCanvas";
import { RuleGuidanceSection, RuleReferenceSection, RuleTokenGroups } from "./RuleTokenGallery";

test("RuleTokenGroups explains each token's emitted CSS in the tooltip", () => {
  const html = renderToStaticMarkup(
    <RuleTokenGroups
      anchorPrefix="test"
      groups={[
        {
          title: "padding",
          rows: [{ className: "p:1x", css: "padding:var(--spacing-1x);" }],
        },
      ]}
    />,
  );

  expect(html).toContain(`data-token="p:1x"`);
  expect(html).toContain(".p\\:1x");
  expect(html).toContain("syntax-selector");
  expect(html).toContain("syntax-property");
  expect(html).toContain("syntax-function");
  expect(html).toContain("Applies the 1x spacing token to padding. Emits padding: var(--spacing-1x).");
});

test("RuleGuidanceSection keeps per-token guidance in the hover card only", () => {
  const guidance = "Rounds open stroke endpoints for friendlier icon strokes.";
  const html = renderToStaticMarkup(
    <RuleGuidanceSection
      anchorPrefix="guidance-test"
      label="stroke-linecap:"
      rows={[
        {
          className: "stroke-linecap:round",
          css: "stroke-linecap:round;",
          guidance,
        },
      ]}
    />,
  );

  expect(html).toContain(`data-token="stroke-linecap:round"`);
  expect(html).toContain(`data-explain="${guidance}"`);
  expect(html.split(guidance).length - 1).toBe(1);
});

test("RuleGuidanceSection suppresses inline token lists when a page-level reference exists", () => {
  const html = renderToStaticMarkup(
    <RuleReferenceProvider reference={<span data-reference-token="">reference</span>}>
      <DemoCanvas title="guided" intro="Guided page">
        <RuleGuidanceSection
          anchorPrefix="guided-test"
          label="display:"
          note="Container display examples."
          rows={[
            {
              className: "display:flex",
              css: "display:flex;",
              guidance: "Creates a flex container.",
            },
          ]}
        >
          <div data-visual-example="">visual</div>
        </RuleGuidanceSection>
      </DemoCanvas>
    </RuleReferenceProvider>,
  );

  expect(html).toContain('data-demo-section-row=""');
  expect(html).toContain('data-visual-example=""');
  expect(html).toContain('data-reference-token=""');
  expect(html).not.toContain('data-token="display:flex"');
});

test("RuleTokenGroups colors token text with the Syntax role palette", () => {
  const html = renderToStaticMarkup(
    <RuleTokenGroups
      anchorPrefix="syntax-colors"
      groups={[
        {
          title: "background color",
          rows: [
            { className: "bg-color:$value|white@hover", css: "background-color:var(--value, white);" },
            { className: "bg-color:[lab(50%_40_59.5)]", css: "background-color:lab(50% 40 59.5);" },
          ],
        },
      ]}
    />,
  );

  expect(html).toContain(`data-syntax-role="property" style="color:${SYNTAX_COLOR_VARS.property}">bg-color</span>`);
  expect(html).toContain(`data-syntax-role="separator" style="color:${SYNTAX_COLOR_VARS.separator}">:</span>`);
  expect(html).toContain(`data-syntax-role="variable" style="color:${SYNTAX_COLOR_VARS.variable}">$</span>`);
  expect(html).toContain(`data-syntax-role="important" style="color:${SYNTAX_COLOR_VARS.important}">|</span>`);
  expect(html).toContain(`data-syntax-role="condition" style="color:${SYNTAX_COLOR_VARS.condition}">hover</span>`);
  expect(html).toContain(`data-syntax-role="bracket" style="color:${SYNTAX_COLOR_VARS.bracket}">[</span>`);
  expect(html).toContain(`data-syntax-role="value" style="color:${SYNTAX_COLOR_VARS.value}">lab(50%</span>`);
});

test("RuleReferenceSection renders compact grouped semantic references", () => {
  const html = renderToStaticMarkup(
    <RuleReferenceSection
      anchorPrefix="reference-test"
      groupDataAttribute="data-family"
      groups={[
        {
          title: "blue",
          hideTitle: true,
          preview: <span data-step="500" />,
          tokenColumns: 6,
          rows: [{ className: "bg-color:blue-500", css: "background-color:var(--color-blue-500);", guidance: "Uses the blue 500 palette color." }],
        },
        {
          title: "Supported forms",
          dataValue: "supported-forms",
          rows: [{ className: "bg-color:transparent", css: "background-color:transparent;", guidance: "Makes the background transparent." }],
        },
      ]}
    />,
  );

  expect(html).not.toContain("Theme tokens");
  expect(html).not.toContain("All tokens");
  expect(html).not.toContain("Complete generated reference.");
  expect(html).toContain('aria-label="blue"');
  expect(html).toContain('data-family="blue"');
  expect(html).toContain('data-family="supported-forms"');
  expect(html).not.toContain(">blue</p>");
  expect(html).toContain(">Supported forms</p>");
  expect(html).toContain("data-reference-preview");
  expect(html).toContain('data-step="500"');
  expect(html).toContain('data-token-columns="6"');
  expect(html).toContain("--rr-token-columns:6");
  expect(html).toContain("overflow-wrap:anywhere");
  expect(html).toContain("word-break:break-word");
  expect(html).toContain(".rr-token-list[data-token-columns]");
  expect(html).toContain("grid-template-columns: repeat(var(--rr-token-columns), max-content)");
  expect(html).toContain("@media (max-width: 720px)");
  expect(html).toContain("border-top:1px dashed");
  expect(html).not.toContain("grid-template-columns:minmax(72px, max-content) minmax(0, 1fr)");
  expect(html).toContain(`data-token="bg-color:blue-500"`);
  expect(html).toContain(`data-explain="Uses the blue 500 palette color."`);
});
