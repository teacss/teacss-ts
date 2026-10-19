import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CodePanel, fitsTeaser, TEASER_LINES } from "./CodePanel";

describe("fitsTeaser", () => {
  test("the boundary sits exactly at the teaser's line count", () => {
    const under = Array.from({ length: TEASER_LINES }, (_, line) => `line ${line}`).join("\n");
    const over = `${under}\none more`;

    expect(fitsTeaser(under)).toBe(true);
    expect(fitsTeaser(over)).toBe(false);
  });

  test("a one-line snippet fits, which is the case the veil was hiding nothing for", () => {
    expect(fitsTeaser("<SettingsIcon size={16} />")).toBe(true);
  });

  test("an empty snippet fits rather than rendering a toggle over nothing", () => {
    expect(fitsTeaser("")).toBe(true);
  });

  test("counts lines, not length — a long single line still fits and scrolls sideways", () => {
    expect(fitsTeaser(`<div className="${"utility:1 ".repeat(60)}" />`)).toBe(true);
  });

  test("a trailing newline counts as the line it opens, matching the listing", () => {
    // `pre` renders the empty final line, so it occupies teaser space too.
    expect(fitsTeaser("a\nb\nc\nd\ne\n")).toBe(false);
  });
});

test("uses one sunken neutral step for both appearances", () => {
  const html = renderToStaticMarkup(createElement(CodePanel, { code: "const ready = true;" }));
  expect(html.includes("material-sunken")).toEqual(true);
  expect(html.includes("@dark")).toEqual(false);
});

test("the listing opens without an animated height change", () => {
  const source = readFileSync(new URL("./CodePanel.tsx", import.meta.url), "utf8");

  expect(source).not.toContain("transition-duration:200");
  expect(source).not.toContain("max-block-size");
});

test("a collapsed long listing renders a theme-adaptive scrim beneath its fade", () => {
  const code = Array.from({ length: TEASER_LINES + 1 }, (_, line) => `line ${line}`).join("\n");
  const html = renderToStaticMarkup(createElement(CodePanel, { code }));

  expect(html).toContain('data-code-veil="true"');
  expect(html).toContain("bg-color:[color-mix(in_oklab,var(--color-neutral-150)_45%,transparent)]");
  expect(html).toContain("bg-image:[linear-gradient(to_top,var(--color-neutral-150)_30%,color-mix(in_oklab,var(--color-neutral-150)_60%,transparent))]");
  expect(html).toContain("opacity:100");
});
