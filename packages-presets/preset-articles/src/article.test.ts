import { expect, it } from "bun:test";
import { createGenerator, LAYER_SHORTCUTS, LAYER_UTILITIES } from "@teacss/core";
import presetStandard from "@teacss/preset-standard";
import presetArticlesDefault, { presetArticles } from "./index";

const exclusionGuard = ":not(:where([data-teacss-article-exclude],[data-teacss-article-exclude] *))";

function articleBlock(target: string, body: string): string {
  return `:where(.article\\:base ${target})${exclusionGuard}{${body}}`;
}

it("exports one zero-option preset factory under the plural identity in the shortcuts layer", () => {
  expect(presetArticlesDefault).toEqual(presetArticles);
  const preset = presetArticles();
  expect(preset.name).toEqual("@teacss/preset-articles");
  expect(preset.layer).toEqual(LAYER_SHORTCUTS);
});

it("emits the complete ordered semantic-descendant utility without declarations on the scope", async () => {
  const generator = await createGenerator({
    presets: [presetArticles()],
  });

  const result = await generator.generate("article:base", {
    minify: true,
    preflights: false,
  });
  const { css, matched } = result;

  expect([...matched]).toEqual(["article:base"]);
  expect(result.getLayer(LAYER_SHORTCUTS)).toEqual(css);
  expect(result.getLayer(LAYER_UTILITIES)).toEqual("");
  expect(css).toEqual(
    [
      articleBlock(":is(h1, h2, h3, h4, h5, h6)", "margin-block:1.5em 0.5em;font-weight:700;line-height:1.25;"),
      articleBlock("h1", "font-size:2em;"),
      articleBlock("h2", "font-size:1.5em;"),
      articleBlock("h3", "font-size:1.25em;"),
      articleBlock("h4", "font-size:1.125em;"),
      articleBlock("h5", "font-size:1em;"),
      articleBlock("h6", "font-size:0.875em;"),
      articleBlock("p", "margin-block:1em;line-height:1.75;"),
      articleBlock("a", "color:currentColor;text-decoration-line:underline;"),
      articleBlock("blockquote", "margin-block:1.5em;margin-inline:0;padding-inline-start:1em;border-inline-start:0.25em solid color-mix(in oklab, currentColor 25%, transparent);line-height:1.75;"),
      articleBlock("hr", "margin-block:2em;border-width:0;border-block-start:0.0625em solid color-mix(in oklab, currentColor 25%, transparent);"),
      articleBlock(":is(ol, ul)", "margin-block:1em;padding-inline-start:2em;list-style-position:outside;line-height:1.75;"),
      articleBlock("ol", "list-style-type:decimal;"),
      articleBlock("ul", "list-style-type:disc;"),
      articleBlock("li", "margin-block:0.25em;"),
      articleBlock("dl", "margin-block:1em;line-height:1.75;"),
      articleBlock("dt", "margin-block-start:1em;font-weight:700;"),
      articleBlock("dd", "margin-inline-start:2em;"),
      articleBlock(":is(code, pre)", "font-family:ui-monospace, monospace;"),
      articleBlock("code:not(:where(pre code))", "font-size:0.875em;"),
      articleBlock("pre", "margin-block:1.5em;padding-block:1em;padding-inline:1em;overflow-x:auto;font-size:0.875em;line-height:1.6;background-color:color-mix(in oklab, currentColor 8%, transparent);"),
      articleBlock("figure", "margin-block:1.5em;margin-inline:0;"),
      articleBlock("figcaption", "margin-block-start:0.5em;font-size:0.875em;line-height:1.5;color:color-mix(in oklab, currentColor 70%, transparent);"),
      articleBlock(":is(img, video)", "max-inline-size:100%;block-size:auto;"),
      articleBlock("table", "margin-block:1.5em;border-collapse:collapse;line-height:1.5;"),
      articleBlock("caption", "margin-block-end:0.5em;font-size:0.875em;line-height:1.5;color:color-mix(in oklab, currentColor 70%, transparent);text-align:start;"),
      articleBlock(":is(th, td)", "padding-block:0.5em;padding-inline:0.75em;border-block-end:0.0625em solid color-mix(in oklab, currentColor 25%, transparent);text-align:start;vertical-align:top;"),
      articleBlock("th", "font-weight:700;"),
    ].join(""),
  );
  expect(css.includes(":where(.article\\:base){")).toEqual(false);
  expect(css.match(/data-teacss-article-exclude/g)?.length).toEqual(56);
  expect(css.includes("var(")).toEqual(false);
  expect(css.includes("--article-")).toEqual(false);
});

it("leaves unsupported article and compatibility vocabulary unmatched", async () => {
  const generator = await createGenerator({
    presets: [presetArticles()],
  });

  const { css, matched } = await generator.generate("article prose prose-lg not-prose article-size:lg article-color:gray article-invert", {
    minify: true,
    preflights: false,
  });

  expect([...matched]).toEqual([]);
  expect(css).toEqual("");
});

it("anchors hover and dark conditions on the article scope", async () => {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight: false }), presetArticles()],
  });

  const hover = await generator.generate("article:base@hover", {
    minify: true,
    preflights: false,
  });
  const dark = await generator.generate("article:base@dark", {
    minify: true,
    preflights: false,
  });

  expect(hover.css.includes(`:where(.article\\:base\\@hover:hover p)${exclusionGuard}`)).toEqual(true);
  expect(hover.css.includes(`:where(.article\\:base\\@hover p:hover)${exclusionGuard}`)).toEqual(false);
  expect(dark.css.includes(`:where(.dark .article\\:base\\@dark p)${exclusionGuard}`)).toEqual(true);
  expect(dark.css.includes(`.dark :where(.article\\:base\\@dark p)${exclusionGuard}`)).toEqual(false);
});

it("keeps the resolved article anchor inside a breakpoint parent", async () => {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight: false }), presetArticles()],
  });

  const { css, matched } = await generator.generate("article:base@md", {
    minify: true,
    preflights: false,
  });

  expect([...matched]).toEqual(["article:base@md"]);
  expect(css.startsWith("@media (min-width: 1024px){")).toEqual(true);
  expect(css.includes(`:where(.article\\:base\\@md p)${exclusionGuard}`)).toEqual(true);
});

it("lets targeted utilities override normal article declarations through specificity", async () => {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight: false }), presetArticles()],
  });

  const { css, matched } = await generator.generate("article:base font-size:3x@_h1", {
    minify: true,
    preflights: false,
  });

  expect([...matched]).toEqual(["article:base", "font-size:3x@_h1"]);
  expect(css.includes(`${articleBlock("h1", "font-size:2em;")}`)).toEqual(true);
  expect(css.includes(".font-size\\:3x\\@_h1 h1{font-size:var(--font-size-3x);}")).toEqual(true);
});

it("locks real declarations with important while leaving control entries unserialized", async () => {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight: false }), presetArticles()],
  });

  const locked = await generator.generate("article:base!", {
    minify: true,
    preflights: false,
  });
  const overridden = await generator.generate("article:base! font-size:3x!@_h1", {
    minify: true,
    preflights: false,
  });

  expect([...locked.matched]).toEqual(["article:base!"]);
  expect(locked.css.match(/!important/g)?.length).toEqual(64);
  expect(locked.css.includes("$$symbol")).toEqual(false);
  expect(locked.css.includes(`:where(.article\\:base\\! h1)${exclusionGuard}{font-size:2em !important;}`)).toEqual(true);
  expect(overridden.css.includes(".font-size\\:3x\\!\\@_h1 h1{font-size:var(--font-size-3x) !important;}")).toEqual(true);
});

it("rejects pseudo-element conditions because they cannot represent an article scope", async () => {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight: false }), presetArticles()],
  });

  const { css, matched } = await generator.generate([String.raw`article:base@[:be\66_ore]`, "article:base@::before", "article:base@::after", "article:base@[::before]", "article:base@[:BEFORE]", "article:base@[:/*x*/before]"], {
    minify: true,
    preflights: false,
  });

  expect([...matched]).toEqual([]);
  expect(css).toEqual("");
});

it("does not confuse longer CSS pseudo-class identifiers with legacy pseudo-elements", async () => {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight: false }), presetArticles()],
  });

  const { css, matched } = await generator.generate(["article:base@[:beforeé]", String.raw`article:base@[:before\x]`], {
    minify: true,
    preflights: false,
  });

  expect([...matched]).toEqual(["article:base@[:beforeé]", String.raw`article:base@[:before\x]`]);
  expect(css.length > 0).toEqual(true);
});

// The Chinese variants add to the shared table rather than replacing it, so
// every base declaration stays and the variant only refines what Han text needs.
it("keeps the whole base table under each Chinese variant", async () => {
  const generator = await createGenerator({ presets: [presetArticles()] });
  const base = await generator.generate("article:base", { minify: true, preflights: false });

  for (const variant of ["hans", "hant"]) {
    const scoped = await (await createGenerator({ presets: [presetArticles()] })).generate(`article:${variant}`, { minify: true, preflights: false });
    const baseBodies = String(base.css).match(/\{[^}]+\}/g) ?? [];
    const variantCss = String(scoped.css).replaceAll(`article\\:${variant}`, "article\\:base");

    expect(baseBodies.length > 0).toEqual(true);
    for (const body of baseBodies) expect(variantCss.includes(body)).toEqual(true);
    // Every article selector has zero specificity, so a refinement only wins by
    // landing after the block it refines. Containment alone is order-blind.
    expect(variantCss.indexOf("line-height:1.8;") > variantCss.lastIndexOf("line-height:1.75;")).toEqual(true);
    expect(variantCss.indexOf("line-height:1.4;") > variantCss.lastIndexOf("line-height:1.25;")).toEqual(true);
  }
});

it("gives Chinese the spacing, leading, and justification Han text needs", async () => {
  const generator = await createGenerator({ presets: [presetArticles()] });

  const { css, matched } = await generator.generate("article:hans", { minify: true, preflights: false });

  expect([...matched]).toEqual(["article:hans"]);
  // CSS Text 4 spacing between Han and Latin, and punctuation squeezing.
  expect(css).toContain("text-autospace:normal");
  expect(css).toContain("text-spacing-trim:space-first");
  expect(css).toContain("line-break:strict");
  expect(css).toContain("text-justify:inter-character");
  // Han lines carry more ink, so body and headings both take more leading.
  expect(css).toContain("line-height:1.8");
  expect(css).toContain("line-height:1.4");
  expect(css).toContain("word-break:normal");
  // An underline at the Latin baseline cuts through Han glyphs, and pinyin or
  // bopomofo sits over the base text.
  expect(css).toContain("text-underline-offset:0.15em");
  expect(css).toContain("ruby-position:over");
  // Web Chinese separates paragraphs by space, never by an indent.
  expect(css).not.toContain("text-indent");
});

it("selects each script on the scope, since a face and a glyph set inherit", async () => {
  const simplified = await (await createGenerator({ presets: [presetArticles()] })).generate("article:hans", { minify: true, preflights: false });
  const traditional = await (await createGenerator({ presets: [presetArticles()] })).generate("article:hant", { minify: true, preflights: false });

  // Pinned whole: a direction added anywhere in the scope has to fail here, and
  // a positional substring check would only catch it as the first declaration.
  expect(simplified.css).toContain('.article\\:hans{font-family:"PingFang SC", "Hiragino Sans GB", "Source Han Sans SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif;font-variant-east-asian:simplified;max-inline-size:36em;}');
  expect(traditional.css).toContain('.article\\:hant{font-family:"PingFang TC", "Hiragino Sans CNS", "Source Han Sans TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif;font-variant-east-asian:traditional;max-inline-size:36em;}');
});

// Direction is an ordinary property, so it composes rather than doubling the
// vocabulary: what the variant carries is whatever reads the same in both flows
// or is inert in one of them.
it("carries the vertical refinements without naming a direction", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: false }), presetArticles()] });

  const { css, matched } = await generator.generate("article:hant writing-mode:vertical-rl", { minify: true, preflights: false });

  expect([...matched]).toEqual(["article:hant", "writing-mode:vertical-rl"]);
  // The turn itself is the ordinary utility, and it sorts after the preset.
  expect(css).toContain(".writing-mode\\:vertical-rl{writing-mode:vertical-rl;}");
  expect(css.indexOf(".article\\:hant{") < css.indexOf(".writing-mode\\:vertical-rl{")).toEqual(true);
  // 縦中横 is left out: no engine has shipped the `digits` value, and `all`
  // would need an inline wrapper this scope cannot supply.
  expect(css).not.toContain("text-combine-upright");
  // Code would lose every alignment it has if it rotated.
  expect(css).toMatch(/pre\)[^{]*\{[^}]*writing-mode:horizontal-tb/);
  // Pinning makes it an orthogonal box, and margins resolve in the box's own
  // mode — so a logical margin here would stop separating code from the columns.
  expect(css).toMatch(/pre\)[^{]*\{[^}]*margin:1\.5em/);
});

it("rejects an unknown article variant", async () => {
  const generator = await createGenerator({ presets: [presetArticles()] });

  const { css, matched } = await generator.generate(["article:zh", "article:hans-vertical", "article:hans-x", "article:"], { minify: true, preflights: false });

  expect([...matched]).toEqual([]);
  expect(css).toEqual("");
});
