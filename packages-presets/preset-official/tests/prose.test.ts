import { expect, it } from "bun:test";
import { createGenerator, LAYER_SHORTCUTS, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { parse, walk } from "css-tree";
import { presetOfficial } from "../src/index";

const exclusion = ":not(:where([data-teacss-article-exclude],[data-teacss-article-exclude] *))";

async function generate(input: string | string[]) {
  const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()] });
  return generator.generate(input, { minify: true, preflights: false });
}

it("covers semantic article descendants at zero specificity", async () => {
  const result = await generate("article");
  const css = result.getLayer(LAYER_SHORTCUTS) ?? "";
  expect([...result.matched]).toEqual(["article"]);
  expect(css.includes(`:where(.article :is(h1, h2, h3, h4, h5, h6))${exclusion}{margin-block:1.5em 0.5em;font-weight:700;line-height:1.4;text-wrap:balance;}`)).toEqual(true);
  expect(css.includes(`:where(.article h4)${exclusion}{font-size:1.125em;}`)).toEqual(true);
  expect(css.includes(`:where(.article h5)${exclusion}{font-size:1em;}`)).toEqual(true);
  expect(css.includes(`:where(.article h6)${exclusion}{font-size:1em;}`)).toEqual(true);
  expect(css.includes(`:where(.article dl)${exclusion}{margin-block:1em;line-height:1.75;}`)).toEqual(true);
  expect(css.includes(`:where(.article dt)${exclusion}{margin-block-start:1em;font-weight:700;}`)).toEqual(true);
  expect(css.includes(`:where(.article dd)${exclusion}{margin-inline-start:2em;}`)).toEqual(true);
  expect(css.includes(`:where(.article code:not(:where(pre code)))${exclusion}{font-size:0.875em;}`)).toEqual(true);
  expect(css.includes(`:where(.article pre)${exclusion}{margin-block:1.5em;padding-block:1em;padding-inline:1em;overflow-x:auto;font-size:0.875em;line-height:1.6;}`)).toEqual(true);
  expect(css.includes(`:where(.article figure)${exclusion}{margin-block:1.5em;margin-inline:0;}`)).toEqual(true);
  expect(css.includes(`:where(.article figcaption)${exclusion}{margin-block-start:0.5em;font-size:0.875em;line-height:1.5;}`)).toEqual(true);
  expect(css.includes(`:where(.article table)${exclusion}{margin-block:1.5em;border-collapse:collapse;line-height:1.5;}`)).toEqual(true);
  expect(css.includes(`:where(.article caption)${exclusion}{margin-block-end:0.5em;font-size:0.875em;line-height:1.5;text-align:start;}`)).toEqual(true);
  expect(css.includes(`:where(.article th)${exclusion}{font-weight:700;}`)).toEqual(true);
});

// An iframe has no natural ratio, so it keeps its height.
it("fits embedded media to the measure", async () => {
  const { css } = await generate("article");
  expect(css.includes(`:where(.article :is(img, video, svg, canvas))${exclusion}{max-inline-size:100%;block-size:auto;}`)).toEqual(true);
  expect(css.includes(`:where(.article iframe)${exclusion}{max-inline-size:100%;}`)).toEqual(true);
});

it("preserves the root type and reading measure using logical axes", async () => {
  const { css } = await generate("article");
  expect(css.includes("text-wrap:pretty;")).toEqual(false);
  expect(css.includes("inline-size:100%;max-inline-size:65ch;margin-inline:auto;")).toEqual(true);
  expect(css.includes("font-size:var(--font-size-3x);line-height:var(--line-height-4x);")).toEqual(true);
  expect(css.includes(`:where(.article > :first-child)${exclusion}{margin-block-start:0;}`)).toEqual(true);
  expect(css.includes(`:where(.article > :last-child)${exclusion}{margin-block-end:0;}`)).toEqual(true);
});

it("provides standalone simplified and traditional article including the full base", async () => {
  const base = await generate("article");
  const hans = await generate("article-hans");
  const hant = await generate("article-hant");
  const descendants = (css: string) => css.match(/:where\([^{}]+\{[^}]+\}/gu) ?? [];
  const baseBlocks = descendants(base.css);
  expect(baseBlocks.length > 20).toEqual(true);
  expect(baseBlocks.every((block) => hans.css.replaceAll(".article-hans", ".article").includes(block))).toEqual(true);
  expect(baseBlocks.every((block) => hant.css.replaceAll(".article-hant", ".article").includes(block))).toEqual(true);
  expect(hans.css.includes('"PingFang SC", "Hiragino Sans GB", "Source Han Sans SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif')).toEqual(true);
  expect(hant.css.includes('"PingFang TC", "Hiragino Sans CNS", "Source Han Sans TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif')).toEqual(true);
  expect(hans.css.includes("font-variant-east-asian:simplified;max-inline-size:36em;")).toEqual(true);
  expect(hant.css.includes("font-variant-east-asian:traditional;max-inline-size:36em;")).toEqual(true);
  expect(hans.css.indexOf("line-height:1.8;") > hans.css.lastIndexOf("line-height:1.75;")).toEqual(true);
  expect(hant.css.includes("text-autospace:normal;text-spacing-trim:space-first;line-break:strict;letter-spacing:normal;")).toEqual(true);
  expect(hans.css.includes("text-autospace:normal;text-spacing-trim:space-first;")).toEqual(true);
  expect(hans.css.includes("line-break:strict;word-break:normal;overflow-wrap:anywhere;")).toEqual(true);
  expect(hant.css.includes("line-break:strict;word-break:normal;overflow-wrap:anywhere;")).toEqual(true);
  expect(hant.css.includes("text-align:justify;text-justify:inter-character;")).toEqual(true);
  expect(hant.css.includes("ruby-position:over;")).toEqual(true);
  expect(hans.css.includes("text-underline-offset:0.15em;")).toEqual(true);
});

it("composes vertical flow without rotating code or dropping its separating margin", async () => {
  const { css, matched } = await generate("article-hant writing-mode:vertical-rl");
  expect([...matched]).toEqual(["article-hant", "writing-mode:vertical-rl"]);
  expect(css.includes(`:where(.article-hant pre)${exclusion}{writing-mode:horizontal-tb;text-autospace:no-autospace;margin:1.5em;}`)).toEqual(true);
  expect(css.includes("text-combine-upright")).toEqual(false);
  expect(css.includes("text-indent")).toEqual(false);
});

it("keeps consumer colors out of every article declaration including shorthands", async () => {
  const { css } = await generate("article article-hans article-hant");
  const colors: string[] = [];
  walk(parse(css), {
    visit: "Declaration",
    enter(node) {
      if (/(?:^|-)color$|^(?:fill|stroke|background|border(?:-(?:block|inline)(?:-(?:start|end))?)?)$/u.test(node.property)) colors.push(node.property);
    },
  });
  expect(colors).toEqual([]);
  expect(css.includes("color-mix(")).toEqual(false);
});

it("preserves subject states and applies the global scheme to article", async () => {
  const hover = await generate("article@hover");
  const dark = await generate("article@dark");
  const media = await generate("article-hans@md");
  const darkProse = dark.getLayer(LAYER_SHORTCUTS) ?? "";
  expect(hover.css.includes(`:where(.article\\@hover:hover p)${exclusion}`)).toEqual(true);
  expect(darkProse).not.toContain("@scope");
  expect(darkProse.includes(`:where(.article\\@dark:is(:root:where(html[data-css-appearance="dark"]),:where(html[data-css-appearance="dark"]) *) p)${exclusion}`)).toEqual(true);
  expect(media.css.startsWith("@media (min-width: 1024px){")).toEqual(true);
  expect(media.css.includes(`:where(.article-hans\\@md p)${exclusion}`)).toEqual(true);
});

it("allows targeted utility and important overrides without leaking internal controls", async () => {
  const normal = await generate("article font-size:3x@_h1");
  const important = await generate("article! font-size:3x!@_h1");
  expect(normal.css.includes(".font-size\\:3x\\@_h1 h1{font-size:var(--font-size-3x);}")).toEqual(true);
  expect(important.css.includes(".font-size\\:3x\\!\\@_h1 h1{font-size:var(--font-size-3x) !important;}")).toEqual(true);
  expect(important.css.includes("!important")).toEqual(true);
  expect(important.css.includes("$$symbol")).toEqual(false);
});

it("rejects pseudo-element scopes, including legacy and escaped spellings", async () => {
  const result = await generate(["article@::before", "article-hans@::after", "article-hant@[::before]", "article@[:BEFORE]", "article@[:/*x*/before]", String.raw`article@[:be\66_ore]`]);
  expect([...result.matched]).toEqual([]);
  expect(result.css).toEqual("");
});

it("does not misread longer pseudo identifiers as legacy pseudo-elements", async () => {
  const { matched } = await generate(["article@[:beforeé]", String.raw`article@[:before\x]`]);
  expect([...matched]).toEqual(["article@[:beforeé]", String.raw`article@[:before\x]`]);
});

it("does not expose internal rules or invent additional language and exclusion classes", async () => {
  const { css, matched } = await generate("prose-content:base prose-content:hans prose-content:hant prose-zh prose-hans-vertical not-prose");
  expect([...matched]).toEqual([]);
  expect(css).toEqual("");
});

it("supports consumer shortcuts when the complete preset is preserved", async () => {
  const generator = await createGenerator<Theme>({
    presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()],
    shortcuts: [["reading", "article-hans"]],
  });
  const { css, matched } = await generator.generate("reading@hover", { minify: true, preflights: false });
  expect([...matched]).toEqual(["reading@hover"]);
  expect(css.includes(`:where(.reading\\@hover:hover p)${exclusion}`)).toEqual(true);
  expect(css.includes("font-variant-east-asian:simplified;")).toEqual(true);
});
