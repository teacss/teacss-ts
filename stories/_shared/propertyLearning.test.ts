import { expect, test } from "bun:test";
import { learningIntroForProperty } from "./propertyLearning";

test("learningIntroForProperty explains min-width in beginner terms", () => {
  const intro = learningIntroForProperty("sizing", "min-width", [{ class: "min-w:1x", css: "min-width:var(--spacing-1x);" }]);

  expect(intro).toContain("Sets the smallest width an element may shrink to");
  expect(intro).toContain("TeaCSS exposes it through min-w:.");
  expect(intro).toContain("Hover any token to inspect the exact CSS it emits.");
});

test("learningIntroForProperty keeps long prefix lists readable", () => {
  const intro = learningIntroForProperty("borders", "border-width", [
    { class: "border-width:1", css: "border-width:1px;" },
    { class: "border-t-width:1", css: "border-top-width:1px;" },
    { class: "border-r-width:1", css: "border-right-width:1px;" },
    { class: "border-b-width:1", css: "border-bottom-width:1px;" },
    { class: "border-l-width:1", css: "border-left-width:1px;" },
  ]);

  expect(intro).toContain("Sets the thickness of the border line.");
  expect(intro).toContain("TeaCSS exposes it through prefixes such as border-width:, border-t-width:, and border-r-width:.");
  expect(intro).not.toContain("and border-b-width: and related prefixes");
});
