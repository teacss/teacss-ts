import { describe, expect, test } from "bun:test";
import { formatCss } from "./formatCss";

describe("formatCss", () => {
  test("single declaration expands to an indented multi-line rule, with escaped selector", () => {
    expect(formatCss("text-align:center", "text-align:center;")).toBe(".text-align\\:center {\n  text-align: center;\n}");
  });

  test("normalizes the space after the colon", () => {
    expect(formatCss("opacity:50", "opacity:50%;")).toBe(".opacity\\:50 {\n  opacity: 50%;\n}");
  });

  test("multiple declarations expand to a multi-line rule", () => {
    expect(formatCss("box-shadow:1x", "--T-shadow:var(--shadow-1x);box-shadow:var(--a), var(--b);")).toBe(".box-shadow\\:1x {\n  --T-shadow: var(--shadow-1x);\n  box-shadow: var(--a), var(--b);\n}");
  });

  test("escapes selector specials (/, %, [, ])", () => {
    expect(formatCss("flex-basis:1/2", "flex-basis:calc(var(--spacing) * 0.5);")).toBe(".flex-basis\\:1\\/2 {\n  flex-basis: calc(var(--spacing) * 0.5);\n}");
    expect(formatCss("columns:[2]", "columns:2;")).toBe(".columns\\:\\[2\\] {\n  columns: 2;\n}");
  });

  test("commas inside a value are not split (only `;` separates declarations)", () => {
    expect(formatCss("will-change:[transform,opacity]", "will-change:transform,opacity;")).toBe(".will-change\\:\\[transform\\,opacity\\] {\n  will-change: transform,opacity;\n}");
  });
});
