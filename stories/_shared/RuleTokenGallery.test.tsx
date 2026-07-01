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
  expect(html).toContain("Applies the 1x spacing token to padding. Emits padding: var(--spacing-1x).");
});

test("RuleGuidanceSection renders each token's beginner guidance", () => {
  const html = renderToStaticMarkup(
    <RuleGuidanceSection
      anchorPrefix="guidance-test"
      label="stroke-linecap:"
      rows={[
        {
          className: "stroke-linecap:round",
          css: "stroke-linecap:round;",
          guidance: "Rounds open stroke endpoints for friendlier icon strokes.",
        },
      ]}
    />,
  );

  expect(html).toContain(`data-token="stroke-linecap:round"`);
  expect(html).toContain("Rounds open stroke endpoints for friendlier icon strokes.");
});
