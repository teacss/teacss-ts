import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RuleGuidanceSection, RuleTokenGroups } from "./RuleTokenGallery";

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
