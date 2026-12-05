import { expect, it } from "bun:test";
import { type CSSObjectInput, createGenerator, type Preset, symbols } from "@teacss/core";
import presetIcons from "@teacss/preset-icons";
import { presetOfficial } from "@teacss/preset-official";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import MagicString from "magic-string";
import { transformDirectives } from "./transform";

const ICON_SVG = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h16v16H4z"/></svg>';

it("applies complete background patterns and local role colors without emitted shortcut selectors", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: "on-demand" }) as unknown as Preset<Theme>, presetOfficial()] });
  const code = new MagicString(".paper{@apply bg-pattern-checkerboard-grid $bg-pattern-primary-color:$color-primary-800 $bg-pattern-neutral-color:$color-neutral-700;}.dots{@apply bg-pattern-dot-grid@md;}");
  await transformDirectives(code, generator, {}, "patterns.css");
  const out = code.toString();
  expect(out).toContain("background-size:32px 32px,32px 32px,64px 64px");
  expect(out).toContain("linear-gradient(to right,transparent 50%,var(--bg-pattern-primary-color,currentColor) 50% calc(50% + 1px),transparent calc(50% + 1px))");
  expect(out).toContain("linear-gradient(to bottom,transparent 50%,var(--bg-pattern-primary-color,currentColor) 50% calc(50% + 1px),transparent calc(50% + 1px))");
  expect(out).toContain("conic-gradient(var(--bg-pattern-neutral-color,var(--bg-pattern-primary-color,currentColor)) 25%,transparent 0 50%,var(--bg-pattern-neutral-color,var(--bg-pattern-primary-color,currentColor)) 0 75%,transparent 0)");
  expect(out).toContain("--bg-pattern-primary-color:var(--color-primary-800)");
  expect(out).toContain("--bg-pattern-neutral-color:var(--color-neutral-700)");
  expect(out).toContain("--color-primary-800:var(--color-ink-800)");
  expect(out).toContain("--color-neutral-700:var(--color-gray-700)");
  expect(out).toContain("@media (min-width: 1024px)");
  expect(out).toContain(".dots{background-image:radial-gradient(circle,var(--bg-pattern-primary-color,currentColor) 0 1px,transparent 1.5px);background-size:16px 16px;}");
  expect(out).not.toMatch(/@apply|\.bg-pattern-/u);

  const updated = new MagicString(".paper{@apply bg-pattern-graph-paper;}");
  await transformDirectives(updated, generator, {}, "patterns.css");
  expect(updated.toString()).toContain("background-size:20px 20px");
  expect(updated.toString()).not.toContain("--color-primary-800:");
  expect(updated.toString()).not.toContain("--color-neutral-700:");
});

it("applies a structural condition whose attribute value holds a quoted space", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  const spaced = new MagicString(".a { @apply d:none@_[data-state='a b']; }");
  const joined = new MagicString(".a { @apply d:none@_[data-state='ab']; }");
  await transformDirectives(spaced, generator, {}, "test.css");
  await transformDirectives(joined, generator, {}, "test.css");
  expect(spaced.toString()).toBe('.a [data-state="a b"]{display:none;}');
  expect(spaced.toString().replace("a b", "ab")).toBe(joined.toString());
});

it("applies Official display to the final target and preserves importance", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
  const code = new MagicString(".panel{ @apply stack-row!@>button; }");
  await transformDirectives(code, generator, {}, "panel.css");
  expect(code.toString()).toContain(".panel>button{display:flex !important;");
  expect(code.toString()).not.toContain("@apply");
});

it("applies opt-in focus and overlay groups to consumer selectors", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: "on-demand" }) as unknown as Preset<Theme>, presetOfficial()] });
  const code = new MagicString(".control{@apply ring-shadow!@focus-visible;}.content{@apply {overlay-content;p:0}@sm;}");
  await transformDirectives(code, generator, {}, "fragments.css");
  const out = code.toString();
  expect(out).toContain(".control:focus-visible");
  expect(out).toMatch(/outline-color:Highlight\s*!important/u);
  expect(out).toContain("@media (forced-colors: active)");
  expect(out).toContain("@property --T-shadow-outline-shadow");
  expect(out).toContain("@media (min-width: 768px)");
  expect(out).toContain("display:flex");
  expect(out.indexOf("outline-style:solid")).toBeGreaterThan(out.indexOf("outline-style:none"));
  expect(out.indexOf("padding:0")).toBeGreaterThan(out.indexOf("padding:calc(var(--spacing) * 4)"));
  expect(out).toContain("padding:0");
  expect(out).toContain("--spacing:0.25rem");
  expect(out).not.toMatch(/@apply|\.ring-shadow|\.overlay-content/u);
});

it("carries on-demand preflight dependencies with applied CSS without extra utility selectors", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand" })] });
  const code = new MagicString(".panel{ @apply p:4 bg-color:red-500; }");
  await transformDirectives(code, generator, {}, "panel.css");
  const out = code.toString();
  expect(out.includes("--spacing:0.25rem")).toEqual(true);
  expect(out.includes("--color-red-500:")).toEqual(true);
  expect(out.includes(".p\\:4")).toEqual(false);
  expect(out.includes("box-sizing:border-box")).toEqual(false);

  const updated = new MagicString(".panel{ @apply m:2; }");
  await transformDirectives(updated, generator, {}, "panel.css");
  expect(updated.toString().includes("--spacing:0.25rem")).toEqual(true);
  expect(updated.toString().includes("--color-red-500:")).toEqual(false);

  const removed = new MagicString(".panel{ color:inherit; }");
  await transformDirectives(removed, generator, {}, "panel.css");
  expect(removed.toString()).toEqual(".panel{ color:inherit; }");
});

it("collects nested and custom-property apply dependencies once per stylesheet", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand" })] });
  const code = new MagicString("@media (width > 20rem){.panel{ @apply {p:4;m:2}@hover; & .child{ --at-apply:bg-color:red-500; } }}");
  await transformDirectives(code, generator, {}, "panel.css");
  const out = code.toString();
  expect(out.includes("--spacing:0.25rem")).toEqual(true);
  expect(out.includes("--color-red-500:")).toEqual(true);
  // The root base carries spacing once; modes only override changed colors.
  expect(out.match(/--spacing:/g)?.length).toEqual(1);
  expect(out.includes("@apply")).toEqual(false);
  expect(out.includes("--at-apply")).toEqual(false);
});

it("does not duplicate static full preflights in applied stylesheets", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".panel{ @apply p:4; }");
  await transformDirectives(code, generator, {}, "panel.css");
  expect(code.toString().includes(":root")).toEqual(false);
});

it("keeps theme selectors global when applied from a CSS Module", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: "on-demand" })] });
  const code = new MagicString(".panel{ @apply bg-color:red-500; }");
  await transformDirectives(code, generator, {}, "panel.module.css?inline");
  expect(code.toString().includes(":global(:where(html))")).toEqual(true);
  expect(code.toString().includes('[data-css-appearance="dark"]')).toEqual(true);
  expect(code.toString()).not.toContain("@scope");
  expect(code.toString().startsWith(".panel{")).toEqual(true);
  expect(code.toString().includes(":global(.panel)")).toEqual(false);
});

it("applies language-conditioned shortcuts and groups to local CSS Module hosts", async () => {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight: false })],
    shortcuts: { localized: "p:4@lang-zh-CN" },
  });
  const code = new MagicString(".panel{@apply localized@hover;}.fallback{@apply {m:2;opacity:50}@!lang-zh-Hans;}");
  await transformDirectives(code, generator, {}, "panel.module.css");
  const out = code.toString();
  const positive = ':is(:where(html:root)[lang="zh-cn"i],:where(html:root)[lang="zh-cn"i] *)';
  const negative = ':not(:is(:where(html:root)[lang="zh-hans"i],:where(html:root)[lang="zh-hans"i] *))';
  expect(out).toContain(`.panel:hover${positive}{padding:calc(var(--spacing) * 4);}`);
  expect(out).toContain(`.fallback${negative}{margin:calc(var(--spacing) * 2);opacity:50%;}`);
  expect(out).not.toContain(":global(.panel)");
  expect(out).not.toContain("@apply");
  expect(out).not.toContain(".localized");
});

it("expands @apply into the utilities' declarations", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{ @apply p:4 bg-color:red-500; }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("padding:");
  expect(out).toContain("background-color:");
  expect(out).not.toContain("@apply");
});

it("resolves theme() inside @apply arbitrary values", async () => {
  const generator = await createGenerator({ presets: [presetStandard()], theme: { colors: { brand: { 500: "#0f766e" } } } });

  const plain = new MagicString('.btn{ @apply bg-color:[theme("colors.brand.500")]; }');
  await transformDirectives(plain, generator, {}, "test.css");
  expect(plain.toString()).toMatch(/^\.btn\{ background-color:var\(--color-brand-500\); \}\n[\s\S]*--color-brand-500:#0f766e;/);
  expect(plain.toString()).not.toContain("theme(");

  const variable = new MagicString('.btn{ --at-apply: bg-color:[theme("colors.brand.500")]; }');
  await transformDirectives(variable, generator, {}, "test.css");
  expect(variable.toString()).toMatch(/^\.btn\{ background-color:var\(--color-brand-500\); \}\n[\s\S]*--color-brand-500:#0f766e;/);
  expect(variable.toString()).not.toContain("theme(");

  const conditioned = new MagicString('.btn{ @apply bg-color:[theme("colors.brand.500")]@hover; }');
  await transformDirectives(conditioned, generator, {}, "test.css");
  expect(conditioned.toString()).toContain(":hover");
  expect(conditioned.toString()).toMatch(/^\.btn:hover\{background-color:var\(--color-brand-500\);\}\n[\s\S]*--color-brand-500:#0f766e;/);
  expect(conditioned.toString()).not.toContain("theme(");
});

it("reads an apply variable's unquoted theme() as @apply does", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  for (const body of ["text-color:[theme(colors.red.500)]", "text-color:[theme(colors.red.500/50%)]@hover", "{text-color:theme(colors.red.500)}@hover"]) {
    const apply = new MagicString(`.a { @apply ${body}; }`);
    const variable = new MagicString(`.a { --at-apply: ${body}; }`);
    await transformDirectives(apply, generator, {}, "a.css");
    await transformDirectives(variable, generator, {}, "a.css");
    expect(apply.toString()).toContain("--color-red-500");
    expect(variable.toString()).toEqual(apply.toString());
  }
});

it("expands group syntax in @apply", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });

  const atRule = new MagicString(".btn{ @apply {p:4;m:2}@hover; }");
  await transformDirectives(atRule, generator, {}, "test.css");
  expect(atRule.toString()).toEqual(".btn:hover{padding:calc(var(--spacing) * 4);margin:calc(var(--spacing) * 2);}");

  const variable = new MagicString(".btn{ --at-apply: {p:4;m:2}@hover; }");
  await transformDirectives(variable, generator, {}, "test.css");
  expect(variable.toString()).toEqual(".btn:hover{padding:calc(var(--spacing) * 4);margin:calc(var(--spacing) * 2);}");

  const unconditioned = new MagicString(".btn{ @apply {p:4;m:2}; }");
  await transformDirectives(unconditioned, generator, {}, "test.css");
  expect(unconditioned.toString()).toEqual(".btn{ padding:calc(var(--spacing) * 4);margin:calc(var(--spacing) * 2); }");
});

it("keeps surrounding declarations while an @apply group is consumed", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });

  const trailing = new MagicString(".btn{ @apply {p:4;m:2}@hover; color: red; }");
  await transformDirectives(trailing, generator, {}, "test.css");
  expect(trailing.toString()).toContain("color: red");
  expect(trailing.toString()).not.toContain("@apply");
  expect(trailing.toString()).not.toContain("@hover");

  const leading = new MagicString(".btn{ color: red; @apply {p:4;m:2}@hover }");
  await transformDirectives(leading, generator, {}, "test.css");
  expect(leading.toString()).toContain("color: red");
  expect(leading.toString()).not.toContain("@apply");
});

it("expands a nested @apply group and keeps an attached literal whole", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });

  const nested = new MagicString(".btn{ @apply {p:4;{m:2}@hover}@md; }");
  await transformDirectives(nested, generator, {}, "test.css");
  expect(nested.toString()).toContain("@media (min-width: 1024px)");
  expect(nested.toString()).toContain(".btn:hover{margin:");
  expect(nested.toString()).not.toContain("@apply");

  const literal = new MagicString('.btn{ @apply {content:["{a;b}"];p:4}@hover; }');
  await transformDirectives(literal, generator, {}, "test.css");
  expect(literal.toString()).toContain('content:"{a;b}"');
  expect(literal.toString()).not.toContain("@apply");
});

it("resolves a theme() fallback inside @apply arbitrary values", async () => {
  const generator = await createGenerator({ presets: [presetStandard()], theme: { colors: { brand: { 500: "#0f766e" } } } });

  const present = new MagicString('.btn{ @apply bg-color:[theme("colors.brand.500",#ff0000)]; }');
  await transformDirectives(present, generator, {}, "test.css");
  expect(present.toString()).toMatch(/^\.btn\{ background-color:var\(--color-brand-500\); \}\n[\s\S]*--color-brand-500:#0f766e;/);
  expect(present.toString()).not.toContain("theme(");

  const missing = new MagicString('.btn{ @apply bg-color:[theme("colors.brand.900",#ff0000)]; }');
  await transformDirectives(missing, generator, {}, "test.css");
  expect(missing.toString()).toContain("background-color:#ff0000");
  expect(missing.toString()).not.toContain("theme(");
});

it("preserves URL slashes inside an arbitrary @apply value", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{ @apply bg-image:[url(https://example.com/a.png)]; }");

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toContain("background-image:url(https://example.com/a.png)");
  expect(code.toString()).not.toContain("@apply");
});

it("preserves whitespace inside an arbitrary @apply value", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString('.btn{ @apply content:["hello world"]; }');

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString().includes('content:"hello world";')).toEqual(true);
  expect(code.toString().includes("@apply")).toEqual(false);
});

it("keeps an at sign inside an arbitrary @apply declaration", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString('.btn{@apply content:["@"];}');

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual('.btn{content:"@";}');
});

it("keeps URL credentials inside an arbitrary @apply declaration", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{@apply bg-image:[url(https://user@example.com/a.png)];}");

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual(".btn{background-image:url(https://user@example.com/a.png);}");
});

it("preserves literal escapes inside an arbitrary @apply value", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(String.raw`.btn{ @apply content:[a\_b]; }`);

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString().includes("content:a_b;")).toEqual(true);
  expect(code.toString().includes("@apply")).toEqual(false);
});

it("expands a conditioned @apply token into a host-scoped pseudo rule", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{ @apply p:4@hover; }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  // @hover can't live on a declaration → emitted as `.btn:hover{ … }`.
  expect(out).toContain(".btn:hover{");
  expect(out).toContain("padding:");
  expect(out).not.toContain("@apply");
});

it("wraps a breakpoint-conditioned @apply token in a media query under the host", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{ @apply m:2@md; }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("@media (min-width: 1024px)");
  expect(out).toContain(".btn{");
  expect(out).toContain("margin:");
  expect(out).not.toContain("@apply");
});

it("preserves the declared order of multiple @apply parent conditions", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{@apply p:4@media(min-width:600px)@supports(display:grid);}");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString().replace(/\s+/g, "");

  expect(out).toContain("@media(min-width:600px){@supports(display:grid){.btn{padding:");
  expect(out).not.toContain("@supports(display:grid){@media(min-width:600px)");
});

it("inlines a selector-less raw @apply rule even when noMerge is set", async () => {
  const generator = await createGenerator({
    rules: [[/^raw:declaration$/, () => "color:red;", { noMerge: true }]],
  });
  const code = new MagicString(".btn{@apply raw:declaration;}");

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual(".btn{color:red;}");
});

it("emits a selector-less raw top-level at-rule outside the @apply host", async () => {
  const generator = await createGenerator({
    rules: [[/^raw:keyframes$/, () => "@keyframes pulse{from{opacity:0}to{opacity:1}}"]],
  });
  const code = new MagicString(".btn{@apply raw:keyframes;}");

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual("@keyframes pulse{from{opacity:0}to{opacity:1}}");
});

it("keeps inline declarations inside the host when mixed with a raw top-level at-rule", async () => {
  const generator = await createGenerator({
    rules: [
      [/^raw:declaration$/, () => "color:red;"],
      [/^raw:keyframes$/, () => "@keyframes pulse{from{opacity:0}to{opacity:1}}"],
    ],
  });
  const code = new MagicString(".btn{@apply raw:declaration raw:keyframes;}");

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual(".btn{color:red;}@keyframes pulse{from{opacity:0}to{opacity:1}}");
});

it("splits a mixed @apply: plain decls inline, conditioned token to a sibling rule", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{ @apply p:4 bg-color:red-500@hover; }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("padding:"); // unconditioned → stays in `.btn`
  expect(out).toContain(".btn:hover{"); // conditioned → sibling rule
  expect(out).toContain("background-color:");
  expect(out).not.toContain("@apply");
});

it("expands scoped utilities once for each selector in a host list", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a,.b{@apply space-x:2x;}");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString().replace(/\s+/g, "");

  expect(out.includes(":where(.a>:not(:last-child)),:where(.b>:not(:last-child)){")).toEqual(true);
  expect(out.split(":where(.a>:not(:last-child))").length - 1).toEqual(1);
  expect(out.split(":where(.b>:not(:last-child))").length - 1).toEqual(1);
});

it("preserves functional selector lists while expanding scoped utilities", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a,.b:is(.c,.d){@apply space-x:2x;}");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString().replace(/\s+/g, "");

  expect(out.includes(":where(.a>:not(:last-child)),:where(.b:is(.c,.d)>:not(:last-child)){")).toEqual(true);
});

it("preserves functional commas in the host selector for no-merge utilities", async () => {
  const generator = await createGenerator({
    rules: [
      [
        "article:probe",
        {
          [symbols.selector]: () => ":where(.\\- :is(h1,h2))",
          color: "red",
        } as CSSObjectInput,
        { noMerge: true },
      ],
    ],
  });
  const code = new MagicString(".host:is(.a,.b){@apply article:probe;}");

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual(":where(.host:is(.a,.b) :is(h1,h2)){color:red;}");
});

it("preserves source order when conditioned @apply tokens resolve out of order", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const parseToken = generator.parseToken.bind(generator);
  (generator as any).parseToken = async (token: string, alias?: string) => {
    if (token === "p:4@hover") await new Promise((resolve) => setTimeout(resolve, 30));
    return parseToken(token, alias);
  };
  const code = new MagicString(".btn{ @apply p:4@hover; @apply p:8@hover; }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();
  const first = out.indexOf("calc(var(--spacing) * 4)");
  const second = out.indexOf("calc(var(--spacing) * 8)");

  expect(first >= 0).toEqual(true);
  expect(second > first).toEqual(true);
});

it("throws on an unresolved @apply token by default (throwOnMissing)", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{ @apply p:4 not-a-real-token:x; }");

  await expect(transformDirectives(code, generator, {}, "test.css")).rejects.toThrow(/no rule matched/);
});

it("with throwOnMissing:false, strips an unresolved @apply instead of shipping it raw", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{ @apply not-a-real-token:x; }");

  await transformDirectives(code, generator, { throwOnMissing: false }, "test.css");
  const out = code.toString();

  expect(out).not.toContain("@apply"); // directive stripped, not emitted raw
});

it("removes a host emptied by an unresolved @apply before an adjacent standalone utility", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const code = new MagicString(".btn{@apply not-a-real-token:x;@apply m:2@hover;}");

  await transformDirectives(code, generator, { throwOnMissing: false }, "test.css");

  expect(code.toString()).toEqual(".btn:hover{margin:calc(var(--spacing) * 2);}");
});

it("does not leave an extra semicolon between adjacent inline and standalone @apply directives", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const code = new MagicString(".btn{@apply p:4;@apply m:2@hover;}");

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual(".btn{padding:calc(var(--spacing) * 4);}.btn:hover{margin:calc(var(--spacing) * 2);}");
});

it("removes an apply-variable host emptied by a standalone utility", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const code = new MagicString(".btn{--at-apply:m:2@hover;}");

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual(".btn:hover{margin:calc(var(--spacing) * 2);}");
});

it("does not leave an extra semicolon for mixed inline and standalone apply-variable utilities", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const code = new MagicString(".btn{--at-apply:p:4 m:2@hover;}");

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual(".btn{padding:calc(var(--spacing) * 4);}.btn:hover{margin:calc(var(--spacing) * 2);}");
});

it("respects applyVariable:false by leaving --at-apply untouched", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{ --at-apply: p:4; }");

  await transformDirectives(code, generator, { applyVariable: false }, "test.css");
  const out = code.toString();

  expect(out).toContain("--at-apply: p:4");
  expect(out).not.toContain("padding:");
});

it("uses only the full custom apply-variable name", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{ --x-apply: p:4; --at-apply: m:2; }");

  await transformDirectives(code, generator, { applyVariable: "--x-apply" }, "test.css");
  const out = code.toString();

  expect(out).toContain("padding:");
  expect(out).toContain("--at-apply: m:2");
  expect(out).not.toContain("--x-apply");
});

it("rewrites @screen into a min-width media query from the theme breakpoints", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a{ @screen md { color: red; } }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("@media (min-width: 1024px)"); // md = 1024px in preset-standard
  expect(out).not.toContain("@screen");
});

it("rewrites @screen inside nested CSS without requiring an unrelated @apply", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".outer{.nested{@screen md { color: red; }}}");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("@media (min-width: 1024px)");
  expect(out).not.toContain("@screen");
});

it("rewrites @screen lt-<bp> into a max-width query", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a{ @screen lt-md { color: red; } }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("@media (max-width: 1023.9px)"); // just under md (1024px)
  expect(out).not.toContain("@screen");
});

it("rewrites @screen at-<bp> into a bounded min/max range", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a{ @screen at-md { color: red; } }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  // md (1024px) up to just under the next breakpoint lg (1280px)
  expect(out).toContain("@media (min-width: 1024px) and (max-width: 1279.9px)");
});

it("rewrites @screen at-<largest> with only a min-width (no next breakpoint)", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a{ @screen at-xl { color: red; } }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("@media (min-width: 1440px)");
  expect(out).not.toContain("max-width");
});

it("supports hyphenated @screen names and bounds a decimal-rem range by the next width", async () => {
  const generator = await createGenerator<object>({ theme: { breakpoint: { "tablet-wide": "64.5rem", "tablet-narrow": "64.25rem" } } });
  const code = new MagicString(".a{ @screen at-tablet-narrow { color: red; } }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("@media (min-width: 64.25rem) and (max-width: calc(64.5rem - 0.1px))");
  expect(out).not.toContain("@screen");
});

it("throws on an unknown @screen breakpoint", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a{ @screen nope { color: red; } }");

  await expect(transformDirectives(code, generator, {}, "test.css")).rejects.toThrow(/breakpoint nope not found/);
});

it("resolves the icon() function from a preset-icons collection", async () => {
  const generator = await createGenerator({ presets: [presetIcons({ collections: { test: { tea: ICON_SVG } } })] });
  const code = new MagicString(".a{ background-image: icon('test-tea'); }");

  await transformDirectives(code, generator as any, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("data:image/svg+xml");
  expect(out).not.toContain("icon(");
});

it("resolves icon() from the bundled lucide data without configuration", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });
  const code = new MagicString(".a{ background-image: icon('lucide-house'); }");

  await transformDirectives(code, generator as any, {}, "test.css");

  expect(code.toString()).toContain("data:image/svg+xml");
  expect(code.toString()).not.toContain("icon(");
});

it("keeps icon() of a bundled collection that collections leaves out, as it keeps a missing icon", async () => {
  const declarations = '.a{background:icon("lucide-sun")}.b{background:icon("carbon-sun")}.c{background:icon("lucide-no-such-icon")}';
  const transform = async (collections?: string[]) => {
    const generator = await createGenerator({ presets: [presetIcons({ collections })] });
    const code = new MagicString(declarations);
    await transformDirectives(code, generator, {}, "test.css");
    return code.toString();
  };

  const listed = await transform(["lucide"]);
  expect(listed).toStartWith('.a{background:url("data:image/svg+xml;utf8,');
  expect(listed).toEndWith('.b{background:icon("carbon-sun")}.c{background:icon("lucide-no-such-icon")}');

  for (const collections of [undefined, []]) {
    const all = await transform(collections);
    expect(all.split('url("data:image/svg+xml;utf8,').length - 1).toEqual(2);
    expect(all).toEndWith('.c{background:icon("lucide-no-such-icon")}');
  }
});

it("applies a color argument to icon()", async () => {
  const generator = await createGenerator({ presets: [presetIcons({ collections: { test: { tea: ICON_SVG } } })] });
  const code = new MagicString(".a{ background-image: icon('test-tea', 'red'); }");

  await transformDirectives(code, generator as any, {}, "test.css");
  const out = code.toString().toLowerCase();

  expect(out).toContain("data:image/svg+xml");
  expect(out).toContain("red"); // currentColor replaced with the color arg
  expect(out).not.toContain("currentcolor");
});

it("keeps async function replacements inside their rule while nested @apply resolves", async () => {
  const generator = await createGenerator({
    presets: [
      presetStandard(),
      presetIcons({
        collections: {
          test: async (name) => {
            await new Promise((resolve) => setTimeout(resolve, 30));
            return name === "tea" ? ICON_SVG : undefined;
          },
        },
      }),
    ],
  });
  const code = new MagicString(`.outer{.nested{@apply p:4@hover;}}.icon{background-image:icon("test-tea")}`);

  await transformDirectives(code, generator as any, {}, "test.css");
  const out = code.toString();

  expect(out).toContain(`.icon{background-image:url("data:image/svg+xml`);
  expect(out).not.toContain("icon(");
});

it("processes async functions in one nested rule in source order", async () => {
  const events: string[] = [];
  // The slow collection comes first in source. Sequential processing keeps its
  // start/end paired; overlapping would let the fast one finish in between.
  const trace = (collection: string, delay: number) => async () => {
    events.push(`${collection}:start`);
    await new Promise((resolve) => setTimeout(resolve, delay));
    events.push(`${collection}:end`);
    return ICON_SVG;
  };
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { aa: trace("aa", 20), bb: trace("bb", 1) } })],
  });
  const code = new MagicString('.outer{.a{background:icon("aa-one")};color:red;.b{background:icon("bb-two")}}');

  await transformDirectives(code, generator, {}, "test.css");

  expect(events).toEqual(["aa:start", "aa:end", "bb:start", "bb:end"]);
  expect(code.toString()).not.toContain("icon(");
});

it("resolves the theme() function from the config theme", async () => {
  const generator = await createGenerator({ theme: { colors: { brand: "#abcdef" } } });
  const code = new MagicString(".x{ color: theme('colors.brand'); }");

  await transformDirectives(code, generator as any, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("#abcdef");
  expect(out).not.toContain("theme(");
});

it("resolves theme() inside nested CSS without requiring an unrelated @apply", async () => {
  const generator = await createGenerator({ theme: { colors: { brand: "#abcdef" } } });
  const code = new MagicString(".outer{.nested{color:theme('colors.brand')}}");

  await transformDirectives(code, generator as any, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("color:#abcdef");
  expect(out).not.toContain("theme(");
});

it("keeps a missing theme() value when throwOnMissing is disabled", async () => {
  const generator = await createGenerator<object>({ theme: { colors: {} } });
  const code = new MagicString(".x{color:theme('colors.missing')}");

  await transformDirectives(code, generator, { throwOnMissing: false }, "test.css");

  expect(code.toString()).toEqual(".x{color:theme('colors.missing')}");
});

it("checks apply variables only during the initial syntax scan when no apply syntax exists", async () => {
  const generator = await createGenerator<object>({ theme: { colors: { brand: "#abcdef" } } });
  let applyVariableReads = 0;
  const applyVariable = new Proxy(["--at-apply"], {
    get(target, property, receiver) {
      if (property === "0") applyVariableReads++;
      return Reflect.get(target, property, receiver);
    },
  });
  const code = new MagicString(".a{color:red}.b{padding:1rem}.x{color:theme('colors.brand')}");

  await transformDirectives(code, generator, { applyVariable }, "test.css");

  expect(code.toString()).toEqual(".a{color:red}.b{padding:1rem}.x{color:#abcdef}");
  expect(applyVariableReads).toEqual(1);
});

it("checks apply variables once per rule without direct @apply syntax", async () => {
  // Counts the TS transform's reads; the Rust path reads once and transforms the sheet natively.
  const generator = await createGenerator<object>({ presets: [presetStandard()] });
  let applyVariableReads = 0;
  const applyVariable = new Proxy(["--at-apply"], {
    get(target, property, receiver) {
      if (property === "0") applyVariableReads++;
      return Reflect.get(target, property, receiver);
    },
  });
  const code = new MagicString(".a{color:red;padding:1rem}.b{margin:0;border:0}.x{@apply p:4;}");

  await transformDirectives(code, generator, { applyVariable }, "test.css");

  expect(code.toString()).toContain("padding:calc(var(--spacing) * 4)");
  expect(applyVariableReads).toEqual(2);
});

it("processes nested raw functions when another rule contains apply syntax", async () => {
  const generator = await createGenerator<object>({ presets: [presetStandard({ preflight: true })], theme: { colors: { brand: "#abcdef" } } });
  const code = new MagicString('.outer{.nested{color:theme("colors.brand")}}.x{@apply p:4;}');

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual(".outer{.nested{color:#abcdef}}.x{padding:calc(var(--spacing) * 4);}");
});

it("preserves unrelated empty rules when another rule uses @apply", async () => {
  const generator = await createGenerator<object>({ presets: [presetStandard({ preflight: true })] });
  const code = new MagicString(".keep{}.target{@apply p:4;}.also-empty:is(.a,.b){ }");

  await transformDirectives(code, generator, {}, "test.css");

  expect(code.toString()).toEqual(".keep{}.target{padding:calc(var(--spacing) * 4);}.also-empty:is(.a,.b){ }");
});

it("strips stray entry directives from a non-entry stylesheet", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString('@shortcut card-surface "p:4 rd:2x";\n@safelist "p:8@hover";\n@presets "standard";\n@source "./src/**/*.tsx";\n@custom { --color-brand-500: #0f766e; }\n@custom office "indigo";\n@radius small;\n.keep { color: red }\n');

  await transformDirectives(code, generator, {}, "shortcuts.css");
  const out = code.toString();

  expect(out).not.toContain("@radius");

  expect(out).not.toContain("@shortcut");
  expect(out).not.toContain("@safelist");
  expect(out).not.toContain("@presets");
  expect(out).not.toContain("@source");
  expect(out).not.toContain("@custom");
  expect(out).toContain(".keep { color: red }");
});

it("strips a stray final @radius without its semicolon", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".keep { color: red }\n@radius small");

  await transformDirectives(code, generator, {}, "theme.css");

  expect(code.toString()).toEqual(".keep { color: red }\n");
});

it("keeps a Less @radius variable in a non-entry stylesheet", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const source = "@radius: 4px;\n.a { border-radius: @radius; }\n";
  const code = new MagicString(source);

  await transformDirectives(code, generator, {}, "theme.less");

  expect(code.toString()).toEqual(source);
});

it("strips stray entry directives even alongside @apply content", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString('@shortcut card-surface "p:4";\n.btn{ @apply p:4; }\n');

  await transformDirectives(code, generator, {}, "mixed.css");
  const out = code.toString();

  expect(out).not.toContain("@shortcut");
  expect(out).toContain("padding:");
});

it("leaves entry directives untouched when the stylesheet is the entry (bare @teacss present)", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const source = '@presets "standard";\n@shortcut card-surface "p:4";\n@custom { --color-brand-500: #0f766e; }\n@teacss;\n';
  const code = new MagicString(source);

  await transformDirectives(code, generator, {}, "index.css");

  expect(code.toString()).toEqual(source);
});

it("does not strip directive-shaped text inside strings or nested rules", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const source = '.x { content: \'@shortcut fake "p:1"\'; }\n@media screen { @shortcut nested "p:1"; }\n';
  const code = new MagicString(source);

  await transformDirectives(code, generator, {}, "plain.css");

  expect(code.toString()).toEqual(source);
});

it("keeps mode aliases global while applying a condition to a local CSS Module class", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: false, modeSelectors: { dark: ".night", light: ".day" } })] });
  const code = new MagicString(".panel{@apply p:4@dark;}");
  await transformDirectives(code, generator, {}, "panel.module.css");
  expect(code.toString()).toContain('.panel:global(:is(:root:where(html:is([data-css-appearance="dark"]');
  expect(code.toString()).toContain(":is(.night):not(.day)");
  expect(code.toString()).toContain("{padding:calc(var(--spacing)*4)}");
  expect(code.toString()).not.toContain(":global(.panel)");
  expect(code.toString()).not.toContain("@scope");
  expect(code.toString()).not.toContain("--T-context-");
});

it("keeps a generated fixed dependency global beside its local apply host", async () => {
  const generator = await createGenerator({
    rules: [
      ["fixture:dependency", { [symbols.selector]: () => ":where(.night,.night *)", "--context": "initial" } as CSSObjectInput],
      ["fixture:local", { color: "red" }],
    ],
  });
  const code = new MagicString(".panel{@apply fixture:local fixture:dependency;}");
  await transformDirectives(code, generator, {}, "panel.module.css");
  expect(code.toString()).toEqual(".panel{color:red;}:global(:where(.night,.night *)){--context:initial}");
});

it("rewrites an @screen head followed by any whitespace", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  for (const source of [".a{@screen\tmd{color:red}}", ".a{@screen\nmd{color:red}}"]) {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, "test.css");
    expect(code.toString()).toEqual(".a{@media (min-width: 1024px){color:red}}");
  }
});

it("reads a bare @apply to its end, mixing tokens with conditioned groups", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const padding = "padding:calc(var(--spacing) * 4);";
  const margin = "margin:calc(var(--spacing) * 2);";
  for (const [source, expected] of [
    [".btn{ @apply p:4 {m:2}@hover; }", `.btn{ ${padding} }.btn:hover{${margin}}`],
    [".btn{ @apply {m:2}@hover p:4; color: red }", `.btn{ ${padding} color: red }.btn:hover{${margin}}`],
    [".btn{ color: red; @apply {p:4;m:2}@hover }", `.btn{ color: red;  }.btn:hover{${padding}${margin}}`],
    [".a{ @apply {p:4} m:2@hover; }", `.a{ ${padding} }.a:hover{${margin}}`],
    [".a{ @apply d:flex {p:4;m:2@md}!@hover; }", ".a{ display:flex; }.a:hover{padding:calc(var(--spacing) * 4) !important;}@media (min-width: 1024px){.a:hover{margin:calc(var(--spacing) * 2) !important;}}"],
  ]) {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, "test.css");
    expect(code.toString()).toEqual(expected);
  }
});

it("reads a quoted @apply list across lines", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const padding = "padding:calc(var(--spacing) * 4);";
  const margin = "margin:calc(var(--spacing) * 2);";
  for (const [source, expected] of [
    ['.a{ @apply "p:4\n m:2"; }', `.a{ ${padding}${margin} }`],
    ['.a{ --at-apply: "{m:2}@hover\n p:4"; }', `.a{ ${padding} }.a:hover{${margin}}`],
    ['.a{ @apply "p:4\n m:2"; }\n.b{ color: red; }', `.a{ ${padding}${margin} }\n.b{ color: red; }`],
  ]) {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, "test.css");
    expect(code.toString()).toEqual(expected);
  }
});

it("reads // as a line comment in Sass, Less and Stylus stylesheets", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const source = ".a {\n  // note; more\n  @apply p:4; // tail; x\n  background: url(//cdn/a.png);\n}";
  for (const filename of ["/p/a.scss", "/p/a.less", "/p/a.styl", "/p/App.vue?vue&type=style&index=0&lang.scss"]) {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, filename);
    expect(code.toString()).toEqual(".a {\n  // note; more\n  padding:calc(var(--spacing) * 4); // tail; x\n  background: url(//cdn/a.png);\n}");
  }
});

it("applies inside an at-rule nested in a style rule to the enclosing rule", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const margin = "margin:calc(var(--spacing) * 2);";
  for (const [source, expected] of [
    [".a{ color:red; @media (min-width:1px) { @apply m:2; } }", `.a{ color:red; @media (min-width:1px) { ${margin} } }`],
    [".a{ @supports (x:y) { @apply m:2@hover; } }", `.a{ @supports (x:y) {  &:hover{${margin}}} }`],
  ]) {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, "test.css");
    expect(code.toString()).toEqual(expected);
  }
});

it("applies inside @scope to the scoping root", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const padding = "padding:calc(var(--spacing) * 4);";
  const margin = "margin:calc(var(--spacing) * 2);";
  for (const [source, expected] of [
    ["@scope (.card) { @apply p:4 m:2@hover; color: red; }", `@scope (.card) { ${padding} color: red; :scope:hover{${margin}}}`],
    ["@scope (.card) { @media (x) { @apply m:2@hover; } }", `@scope (.card) { @media (x) {  :scope:hover{${margin}}} }`],
    [".a{ @scope (.b) { @apply m:2; } }", `.a{ @scope (.b) { ${margin} } }`],
    ["@scope (.card) { --at-apply: m:2; }", `@scope (.card) { ${margin} }`],
  ]) {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, "test.css");
    expect(code.toString()).toEqual(expected);
  }
});

it("hosts @apply in @scope whatever the case of the at-rule name", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  for (const name of ["scope", "SCOPE", "Scope"]) {
    const code = new MagicString(`@${name} (.w) { @apply p:4@hover; }`);
    await transformDirectives(code, generator, {}, "a.css");
    expect(code.toString()).toEqual(`@${name} (.w) {  :scope:hover{padding:calc(var(--spacing) * 4);}}`);
  }
});

it("throws on a directive in a stylesheet whose statements cannot be read", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const transform = (source: string) => transformDirectives(new MagicString(source), generator, {}, "test.css");
  // An unclosed `(` or `[` runs to the end of the file, so no rule after it exists.
  for (const source of [".a:x( { @apply p:4@hover; }", ".a[x { @apply p:4; }", ".a:is(.b { @apply p:4; }", ".a:x( { @apply p:4@hover; }\n.b { color: blue; }", ".a:x( { color: red; }\n.b { @apply p:4; }", ".b { @apply p:4; }\n.a:x( { color: red; }", "@media (min-width: 1px { .a { @apply p:4; } }"]) {
    await expect(transform(source)).rejects.toThrow(/^CSS statement has no semicolon or block in test\.css$/);
  }
  for (const source of [".a { @apply p:4", ".a { .b { @apply p:4; }", ".a { color: theme('spacing.4')"]) {
    await expect(transform(source)).rejects.toThrow(/^CSS block is not closed in test\.css$/);
  }
});

it("leaves an unclosed bracket in a preprocessor file to the preprocessor", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  // A preprocessor statement may end with the file, and the preprocessor reports its own brackets.
  for (const id of ["a.scss", "a.less", "a.styl", "App.vue?vue&type=style&lang.scss"]) {
    const source = ".a:x( { @apply p:4; }\n.b { @apply m:2; }";
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, id);
    expect(code.toString()).toEqual(source);
    await expect(transformDirectives(new MagicString(".a { @apply p:4"), generator, {}, id)).rejects.toThrow(`CSS block is not closed in ${id}`);
  }
  const scss = new MagicString(".a { @apply p:4; }\n$x: 1px");
  await transformDirectives(scss, generator, {}, "a.scss");
  expect(scss.toString()).toContain("padding:calc(var(--spacing) * 4)");
});

it("leaves an unreadable stylesheet without a directive alone", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  for (const source of [".a:x( { color: red; }", ".a { color: red"]) {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, "test.css");
    expect(code.toString()).toEqual(source);
  }
});

it("reads a last statement that ends with the file", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const code = new MagicString(".a { @apply p:4 }\n@import 'x.css'");
  await transformDirectives(code, generator, {}, "test.css");
  expect(code.toString()).toContain("padding:calc(var(--spacing) * 4)");
});

it("throws on an @apply or apply variable that names no token", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  for (const source of [".a{ @apply; }", ".a{ @apply p:4; @apply /* nothing */; }", ".a{ --at-apply: ; }", '.a{ @apply ""; }', ".a{ --at-apply: ''; }"]) {
    await expect(transformDirectives(new MagicString(source), generator, {}, "test.css")).rejects.toThrow("[@teacss] @apply: no token to apply in test.css");
  }
});

it("throws on @apply outside a style rule or @scope", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  for (const [source, body] of [
    ["@apply p:4;", "p:4"],
    ["@layer x { @apply p:4 }", "p:4"],
    ["@media (x) { --at-apply: m:2; }", "m:2"],
  ]) {
    const code = new MagicString(source);
    await expect(transformDirectives(code, generator, {}, "test.css")).rejects.toThrow(`[@teacss] @apply: "${body}" is outside a style rule or @scope in test.css`);
  }
});

it("applies conditions before the host's pseudo-element, as the token form does", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const run = async (source: string) => {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, "test.css");
    return code.toString();
  };
  expect(await run(".a::placeholder{@apply text-color:red-500@focus;}")).toEqual(".a:focus::placeholder{color:var(--color-red-500);}");
  const host = await run(".a::before{@apply text-color:red-500@dark;}");
  expect(host).toEqual(await run(".a{@apply text-color:red-500@::before@dark;}"));
  expect(host.endsWith(")::before{color:var(--color-red-500);}")).toEqual(true);
});

it("meets a compound modifier's base class with the host when both are applied", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: true }) as unknown as Preset<Theme>, presetOfficial()] });
  const run = async (source: string) => {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, "test.css");
    return code.toString();
  };
  for (const [base, modifier] of [
    ["menu", "menu--horizontal"],
    ["card", "card--side"],
    ["field-group", "field-group--inline"],
    ["input-shell", "input-shell--grid"],
    ["popover-content", "popover-content--block-end"],
  ]) {
    const css = await run(`.x{@apply ${base} ${modifier};}`);
    expect(css).not.toContain(`.${base}.x`);
    expect(css).toContain(".x:is(.x)");
    expect(await run(`.x{@apply ${modifier};}`)).toContain(`.${base}.x`);
  }
});

it("reads a theme() palette or role step as the variable its utility writes", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const run = async (source: string) => {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, "test.css");
    return code.toString();
  };
  for (const [theme, token] of [
    ["colors.primary.500", "text-color:primary-500"],
    ["colors.red.500/50", "text-color:red-500/50"],
  ]) {
    expect(await run(`.x{color:theme('${theme}');}`)).toEqual(await run(`.x{@apply ${token};}`));
  }
  expect(await run(".x{color:theme('colors.red.500')}")).toMatch(/^\.x\{color:var\(--color-red-500\)\}\n[\s\S]*--color-red-500:oklch\(85\.7% 0\.075 17\.868\);/);
});

it("mixes a theme() color variable at a percentage alpha", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  for (const [alpha, percentage] of [
    ["0.4", "40%"],
    [".5", "50%"],
    ["50", "50%"],
    ["25%", "25%"],
    ["var(--a)", "calc(var(--a) * 100%)"],
  ]) {
    const code = new MagicString(`.x{color:theme('colors.blue.300 / ${alpha}')}`);
    await transformDirectives(code, generator, {}, "test.css");
    expect(code.toString()).toStartWith(`.x{color:color-mix(in oklab, var(--color-blue-300) ${percentage}, transparent)}`);
  }
});

it("keeps theme() colors literal in descriptor blocks", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(`@property --brand{syntax:"<color>";inherits:false;initial-value:theme('colors.red.500')}@font-palette-values --p{font-family:X;override-colors:0 theme('colors.red.500/50')}.x{color:theme('colors.red.500')}`);
  await transformDirectives(code, generator, {}, "test.css");
  expect(code.toString()).toStartWith(`@property --brand{syntax:"<color>";inherits:false;initial-value:oklch(85.7% 0.075 17.868)}@font-palette-values --p{font-family:X;override-colors:0 oklch(85.7% 0.075 17.868 / 50%)}.x{color:var(--color-red-500)}`);
});

it("resolves @apply in style rules nested inside an at-rule block", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const padding = "padding:calc(var(--spacing) * 4);";
  const margin = "margin:calc(var(--spacing) * 2);";
  for (const [source, expected] of [
    [".a { @media (x) { .b { @apply m:2; } } }", `.a { @media (x) { .b { ${margin} } } }`],
    [".a { @media (x) { @apply m:2; .b { @apply p:4; } } }", `.a { @media (x) { ${margin} .b { ${padding} } } }`],
    [".a { @scope (.b) { .x { @apply m:2; } } }", `.a { @scope (.b) { .x { ${margin} } } }`],
  ]) {
    const code = new MagicString(source);
    await transformDirectives(code, generator, {}, "test.css");
    expect(code.toString()).toEqual(expected);
  }
});

it("runs an unclosed string to the end of the text, as teacss-rs does", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  await expect(transformDirectives(new MagicString('.a { content: "oops; }\n}\n.b { @apply p:4; }\n'), generator, {}, "test.css")).rejects.toThrow("CSS block is not closed in test.css");
});

it("reads a Sass line comment inside a map and past a quote in a comment", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const code = new MagicString("// don't\n.a {\n  $m: (a: 1, // isn't\n    b: 2);\n  // a; b\n  @apply p:4;\n  background: url(//cdn/a.png);\n}");
  await transformDirectives(code, generator, {}, "/p/a.scss");
  expect(code.toString()).toEqual("// don't\n.a {\n  $m: (a: 1, // isn't\n    b: 2);\n  // a; b\n  padding:calc(var(--spacing) * 4);\n  background: url(//cdn/a.png);\n}");
});

it("strips a stray entry directive after a Sass line comment holding a quote", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const code = new MagicString("// don't\n@safelist p:4;\n.a { color: red; }");
  await transformDirectives(code, generator, {}, "/p/a.scss");
  expect(code.toString()).toEqual("// don't\n\n.a { color: red; }");
});

it("reads a role color as its palette literal in descriptors and icon() colors", async () => {
  const generator = await createGenerator({ presets: [presetStandard(), presetIcons({ collections: { test: { tea: ICON_SVG } } })] });
  const code = new MagicString(
    `@property --a{syntax:"<color>";inherits:false;initial-value:theme('colors.primary.500')}@property --b{syntax:"<color>";inherits:false;initial-value:theme('colors.neutral.100')}.x{background-image:icon("test-tea", "theme(colors.red.500)")}.y{background-image:icon("test-tea", "theme(colors.primary.500)")}`,
  );
  await transformDirectives(code, generator as any, {}, "test.css");
  const out = code.toString();
  expect(out).toStartWith('@property --a{syntax:"<color>";inherits:false;initial-value:oklch(88.4% 0 0)}@property --b{syntax:"<color>";inherits:false;initial-value:oklch(99.1% 0 0)}');
  expect(out).not.toContain("var(");
  expect(out).toContain("fill='oklch(85.7%25%200.075%2017.868)'");
  expect(out).toContain("fill='oklch(88.4%25%200%200)'");
});

it("follows a role through roles and var() fallbacks to its palette literal", async () => {
  const colors = { ink: { "000": "#fff", "500": "#123456" }, primary: { "000": "var(--color-ink-000, white)", "500": "var(--color-ink-500)" }, focused: { "500": "var(--color-primary-500)" }, lost: { "000": "var(--color-gone-000, white)" } };
  const generator = await createGenerator<object>({ theme: { colors } });
  const code = new MagicString("@property --a{initial-value:theme('colors.primary.500')}@property --b{initial-value:theme('colors.focused.500/50')}@property --c{initial-value:theme('colors.primary.000')}@property --d{initial-value:theme('colors.lost.000')}");
  await transformDirectives(code, generator, {}, "test.css");
  expect(code.toString()).toEqual("@property --a{initial-value:#123456}@property --b{initial-value:rgb(18 52 86 / 50%)}@property --c{initial-value:#fff}@property --d{initial-value:white}");
});

const TRANSLATE_PROPERTIES = '@property --T-translate-x{syntax:"*";inherits:false;}@property --T-translate-y{syntax:"*";inherits:false;}@property --T-translate-z{syntax:"*";inherits:false;}';

it("writes a rule two applied utilities share once", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const repeated = new MagicString('.x{@apply "p:4 m:2 p:4"}');
  await transformDirectives(repeated, generator, {}, "test.css");
  expect(repeated.toString()).toEqual(".x{padding:calc(var(--spacing) * 4);margin:calc(var(--spacing) * 2);}");
  const axes = new MagicString(".x{@apply translate-x:2 translate-y:2}");
  await transformDirectives(axes, generator, {}, "test.css");
  expect(axes.toString()).toEndWith(`}${TRANSLATE_PROPERTIES}`);
});

it("registers the @property of an @apply nested in a style rule at the top level", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const translate = "translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);";
  const code = new MagicString(".card { &.on { @apply translate-x:2; } @media (width > 1px) { @apply translate-y:2; } }");
  await transformDirectives(code, generator, {}, "test.css");
  expect(code.toString()).toEqual(`.card { &.on { --T-translate-x:calc(var(--spacing) * 2);${translate} } @media (width > 1px) { --T-translate-y:calc(var(--spacing) * 2);${translate} } }\n${TRANSLATE_PROPERTIES}`);
  const top = new MagicString(".card { @apply translate-x:2; }");
  await transformDirectives(top, generator, {}, "test.css");
  expect(top.toString()).toEqual(`.card { --T-translate-x:calc(var(--spacing) * 2);${translate} }${TRANSLATE_PROPERTIES}`);
});

it("reports CSS blocks nested past 512 levels instead of overflowing the stack", async () => {
  const generator = await createGenerator({ presets: [presetStandard({ preflight: true })] });
  const nested = (depth: number) => new MagicString(`${".a{".repeat(depth)}@apply p:4;${"}".repeat(depth)}`);
  const atLimit = nested(512);
  await transformDirectives(atLimit, generator, {}, "test.css");
  expect(atLimit.toString()).toContain("padding:calc(var(--spacing) * 4);");
  await expect(transformDirectives(nested(513), generator, {}, "test.css")).rejects.toThrow("CSS blocks nest deeper than 512 levels in test.css");
  await expect(transformDirectives(nested(20000), generator, {}, "test.css")).rejects.toThrow("CSS blocks nest deeper than 512 levels in test.css");
  // Stray closing braces do not buy extra depth.
  await expect(transformDirectives(new MagicString(`${"}".repeat(600)}${nested(600).original}`), generator, {}, "test.css")).rejects.toThrow("unexpected closing brace in test.css");
  // A stylesheet with no directives is not parsed, and braces inside parentheses are not blocks.
  const plain = `${".a{".repeat(600)}color:red${"}".repeat(600)}`;
  const noDirectives = new MagicString(plain);
  await transformDirectives(noDirectives, generator, {}, "test.css");
  expect(noDirectives.toString()).toEqual(plain);
  const inUrl = new MagicString(`.a{background:url(data:x${"{".repeat(600)});@apply p:4;}`);
  await transformDirectives(inUrl, generator, {}, "test.css");
  expect(inUrl.toString()).toContain("padding:calc(var(--spacing) * 4);");
});

for (const [label, css] of [
  ["a comment opener", ".a{background:url(/img/*.png);@apply p:4;}.b{@apply m:2;}"],
  ["a comment opener and a semicolon, with a comment after it", ".a{background:url(data:image/*;base64,AAA);@apply p:4;}\n.b{@apply m:2;}\n/* c */"],
  ["an open bracket", ".a{background:url(a[.png);@apply p:4;}.b{@apply m:2;}"],
  ["an escaped parenthesis", ".a{background:url(a\\)[b.png);@apply p:4;}.b{@apply m:2;}"],
  ["space around it and an uppercase name", ".a{background:URL( a[b.png );@apply p:4;}.b{@apply m:2;}"],
] as const) {
  it(`reads an unquoted url() holding ${label} as one token`, async () => {
    const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
    const code = new MagicString(css);
    await transformDirectives(code, generator, {}, "test.css");
    const out = code.toString();
    expect(out).not.toContain("@apply");
    expect(out).toContain("padding:calc(var(--spacing) * 4);}");
    expect(out).toContain(".b{margin:calc(var(--spacing) * 2);}");
    expect(out).toContain(css.slice(css.indexOf("background"), css.indexOf(";@apply") + 1));
  });
}

it("ends an unquoted url() at its first unmatched ) even past an interpolation, as teacss-rs does", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  await expect(transformDirectives(new MagicString('.a{background:url(#{f(")")}/*.png);@apply p:4;}.b{@apply m:2;}'), generator, {}, "test.scss")).rejects.toThrow("unclosed CSS comment in test.scss");
});

it("keeps a Less mixin named url as a call with ruleset arguments", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  const code = new MagicString(".a{.url({@apply p:4;});}");
  await transformDirectives(code, generator, {}, "test.less");
  expect(code.toString()).not.toContain("@apply");
});

it("rejects an unquoted url() that never closes instead of shipping the @apply it swallowed", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  await expect(transformDirectives(new MagicString(".a{background:url(foo;@apply p:4;}.b{@apply m:2;}"), generator, {}, "test.css")).rejects.toThrow("CSS block is not closed in test.css");
});

it("counts blocks past an unquoted url() holding a comment opener", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  const css = `.a{background:url(/*.png);${".b{".repeat(20000)}@apply m:2;${"}".repeat(20001)}`;
  await expect(transformDirectives(new MagicString(css), generator, {}, "test.css")).rejects.toThrow("nest deeper than 512");
});

it("leaves the next selector alone when a stripped @custom holds theme()", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  const code = new MagicString("@custom --x{color:theme('colors.red.500');}.a{@apply m:2}");
  await transformDirectives(code, generator, {}, "test.css");
  expect(code.toString()).toStartWith(".a{margin:calc(var(--spacing) * 2);}");
  expect(code.toString()).not.toContain("--color-red-500");
});

it("reads blocks after an unclosed string as part of it, so they do not nest", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  const css = `.a{content:"\n${".b{".repeat(20000)}@apply m:2;${"}".repeat(20001)}`;
  await expect(transformDirectives(new MagicString(css), generator, {}, "test.css")).rejects.toThrow("CSS block is not closed in test.css");
});

it("does not count blocks inside a closed string that spans lines", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  const code = new MagicString(`.a{content:"\n${"{".repeat(600)}";@apply m:2;}`);
  await transformDirectives(code, generator, {}, "test.css");
  expect(code.toString()).toContain("margin:calc(var(--spacing) * 2);");
});

it("rewrites a statement @screen", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  const code = new MagicString("@screen md;\n.a{color:red}");
  await transformDirectives(code, generator, {}, "test.css");
  expect(code.toString()).toBe("@media (min-width: 1024px);\n.a{color:red}");
});

for (const [label, css, expected] of [
  ["a block in a custom property", ".a{--x:{a:theme('colors.red.500')};}", ".a{--x:{a:var(--color-red-500)};}"],
  ["an unquoted url()", ".a{background:url(theme('colors.red.500'))}", ".a{background:url(var(--color-red-500))}"],
  ["a stray parenthesis after it", ".a{width:theme('colors.red.500')) ;}", ".a{width:var(--color-red-500)) ;}"],
  ["a fallback whose url() holds a semicolon", ".a{width:theme('nope.x', url(a;b));}", ".a{width:url(a;b);}"],
  ["an escape and a nested call in a fallback", ".a{width:theme('nope.x', calc(1px + (2px * 3)) \\) );}", ".a{width:calc(1px + (2px * 3)) \\);}"],
  ["a fallback that needs resolving", ".a{--x:{a:theme('nope.x', url(theme('colors.red.500')))};}", ".a{--x:{a:url(var(--color-red-500))};}"],
] as const) {
  it(`resolves theme() in ${label}`, async () => {
    const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
    const code = new MagicString(css);
    await transformDirectives(code, generator, {}, "test.css");
    expect(code.toString().split("\n")[0]).toBe(expected);
  });
}

it("leaves theme() in a string and a comment, and a call that never closes", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  for (const css of [".a{content:\"theme('colors.red.500')\"}", ".a{color:/* theme('colors.red.500') */red}", ".a{width:theme('colors.red.500'}"]) {
    const code = new MagicString(css);
    await transformDirectives(code, generator, {}, "test.css");
    expect(code.toString()).toBe(css);
  }
});

it("reports a malformed theme() the value grammar cannot read", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  await expect(transformDirectives(new MagicString(".a{--x:{a:theme(x)};}"), generator, {}, "test.css")).rejects.toThrow("theme() expect a string argument");
});
