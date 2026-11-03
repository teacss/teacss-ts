import { describe, expect, test } from "bun:test";
import { parseEntry } from "./parseEntry";

describe("parseEntry — @presets", () => {
  test("single specifier", () => {
    expect(parseEntry(`@presets "@teacss/preset-standard";`).presets).toEqual(["@teacss/preset-standard"]);
  });
  test("multiple, in source order", () => {
    const out = parseEntry(`@presets "@teacss/preset-standard";\n@presets "./my-preset.ts";`);
    expect(out.presets).toEqual(["@teacss/preset-standard", "./my-preset.ts"]);
  });
  test("single quotes work too", () => {
    expect(parseEntry(`@presets '@teacss/preset-standard';`).presets).toEqual(["@teacss/preset-standard"]);
  });
  test("preserves escaped quoted text and rejects trailing prelude content", () => {
    const out = parseEntry(String.raw`@presets "quoted\"preset"; @presets "ignored" layer;`);
    expect(out.presets).toEqual([String.raw`quoted\"preset`]);
  });
  test("no @presets → empty", () => {
    expect(parseEntry(`@teacss;`).presets).toEqual([]);
  });
  test("text inside strings and nested CSS rules is ignored", () => {
    const out = parseEntry(`.example { content: '@presets "nested"'; }\n"@presets \\"quoted\\"";\n@presets "root";`);
    expect(out.presets).toEqual(["root"]);
  });
  test("directive-shaped text inside an at-rule prelude is ignored", () => {
    expect(parseEntry(`@supports selector(@presets "nested") { color: red; }`).presets).toEqual([]);
  });
});

describe("parseEntry — @source", () => {
  test("include glob", () => {
    expect(parseEntry(`@source "./src/**/*.{ts,tsx}";`).sources).toEqual([{ glob: "./src/**/*.{ts,tsx}", exclude: false }]);
  });
  test("exclude via leading ! inside the string", () => {
    expect(parseEntry(`@source "!./src/**/*.stories.tsx";`).sources).toEqual([{ glob: "./src/**/*.stories.tsx", exclude: true }]);
  });
  test("multiple sources, order + mix", () => {
    const out = parseEntry(`@source "./a/**";\n@source "!./a/skip/**";`);
    expect(out.sources).toEqual([
      { glob: "./a/**", exclude: false },
      { glob: "./a/skip/**", exclude: true },
    ]);
  });
  test("text inside strings and nested CSS rules is ignored", () => {
    const out = parseEntry(`.example { content: '@source "nested"'; }\n"@source \\"quoted\\"";\n@source "./root/**";`);
    expect(out.sources).toEqual([{ glob: "./root/**", exclude: false }]);
  });
  test("directive-shaped text inside an at-rule prelude is ignored", () => {
    expect(parseEntry(`@supports selector(@source "./nested/**") { color: red; }`).sources).toEqual([]);
  });
});

describe("parseEntry — @custom", () => {
  test("base block declarations", () => {
    const out = parseEntry(`@custom {\n  --color-brand-500: #0f766e;\n  --spacing: 0.25rem;\n}`);
    expect(out.custom).toEqual([
      {
        mode: undefined,
        declarations: [
          { property: "--color-brand-500", value: "#0f766e" },
          { property: "--spacing", value: "0.25rem" },
        ],
      },
    ]);
  });
  test("mode block — prelude becomes the mode", () => {
    const out = parseEntry(`@custom dark { --color-slate-500: #94a3b8; }`);
    expect(out.custom).toEqual([{ mode: "dark", declarations: [{ property: "--color-slate-500", value: "#94a3b8" }] }]);
  });
  test("multi-value (comma list) value preserved verbatim", () => {
    const out = parseEntry(`@custom { --shadow-1x: 0 1px 2px #0001, 0 2px 4px #0001; }`);
    expect(out.custom[0].declarations).toEqual([{ property: "--shadow-1x", value: "0 1px 2px #0001, 0 2px 4px #0001" }]);
  });
  test("base + mode blocks, in source order", () => {
    const out = parseEntry(`@custom { --c: #fff; }\n@custom dark { --c: #111; }`);
    expect(out.custom).toEqual([
      { mode: undefined, declarations: [{ property: "--c", value: "#fff" }] },
      { mode: "dark", declarations: [{ property: "--c", value: "#111" }] },
    ]);
  });
  test("empty block → no declarations", () => {
    expect(parseEntry(`@custom {}`).custom).toEqual([{ mode: undefined, declarations: [] }]);
  });
  test("retired theme blocks never register as mode configuration", () => {
    expect(parseEntry(`@custom theme ocean { --color-brand-500: red; }`).custom).toEqual([]);
    expect(parseEntry(`@custom theme ocean dark { --color-brand-500: blue; }`).custom).toEqual([]);
    expect(parseEntry(`@custom theme-dark { --color-brand-500: blue; }`).custom[0].mode).toBe("theme-dark");
  });
  test("reserved and malformed theme preludes drop the block", () => {
    expect(parseEntry(`@custom theme dark { --color-brand-500: #fff; }`).custom).toEqual([]);
    expect(parseEntry(`@custom theme light { --color-brand-500: #fff; }`).custom).toEqual([]);
    expect(parseEntry(`@custom theme { --color-brand-500: #fff; }`).custom).toEqual([]);
    expect(parseEntry(`@custom theme Ocean { --color-brand-500: #fff; }`).custom).toEqual([]);
    expect(parseEntry(`@custom theme ocean light { --color-brand-500: #fff; }`).custom).toEqual([]);
    expect(parseEntry(`@custom theme ocean dark extra { --color-brand-500: #fff; }`).custom).toEqual([]);
  });
  test("base and mode blocks survive editor recovery after a retired theme block", () => {
    const out = parseEntry(`@custom { --c: #fff; }\n@custom dark { --c: #111; }\n@custom theme ocean { --c: #0ea5e9; }`);
    expect(out.custom).toEqual([
      { mode: undefined, declarations: [{ property: "--c", value: "#fff" }] },
      { mode: "dark", declarations: [{ property: "--c", value: "#111" }] },
    ]);
  });
  test("balanced blocks, strings, and semicolons stay inside declaration values", () => {
    const out = parseEntry(`@custom {
  --font-family-display: "Tea; Serif";
  --image-logo: url("data:image/svg+xml;utf8,<svg>{tea}</svg>");
  --spacing: calc((1rem + 2px));
}`);
    expect(out.custom[0].declarations).toEqual([
      { property: "--font-family-display", value: `"Tea; Serif"` },
      { property: "--image-logo", value: `url("data:image/svg+xml;utf8,<svg>{tea}</svg>")` },
      { property: "--spacing", value: "calc((1rem + 2px))" },
    ]);
  });
  test("@custom text inside strings and nested CSS rules is ignored", () => {
    const out = parseEntry(`.example { content: "@custom { --spacing: 1rem; }"; }
@media (width > 40rem) { @custom { --spacing: 2rem; } }
@custom { --spacing: 0.25rem; }`);
    expect(out.custom).toEqual([{ mode: undefined, declarations: [{ property: "--spacing", value: "0.25rem" }] }]);
  });
  test("directive-shaped text inside an at-rule prelude is ignored", () => {
    expect(parseEntry(`@supports selector(@custom dark) { --spacing: 9rem; }`).custom).toEqual([]);
  });
  test("custom-property text inside another declaration value is not registered", () => {
    const out = parseEntry(`@custom { color: var(--not-a-declaration: red); --spacing: 0.25rem; }`);
    expect(out.custom[0].declarations).toEqual([{ property: "--spacing", value: "0.25rem" }]);
  });
  test("comments in declaration values are replaced with one space", () => {
    const out = parseEntry(`@custom { --x: 1 /*note*/ 2; }`);
    expect(out.custom[0].declarations).toEqual([{ property: "--x", value: "1   2" }]);
  });
  test("comment-like text inside a declaration string remains literal", () => {
    const out = parseEntry(`@custom { --x: before /*drop*/ after; --image-logo: url("/*keep*/"); }`);
    expect(out.custom[0].declarations).toEqual([
      { property: "--x", value: "before   after" },
      { property: "--image-logo", value: `url("/*keep*/")` },
    ]);
  });
});

describe("parseEntry — @teacss", () => {
  test("present", () => {
    expect(parseEntry(`@teacss;`).hasTeacss).toBe(true);
  });
  test("absent", () => {
    expect(parseEntry(`@custom { --c: #fff; }`).hasTeacss).toBe(false);
  });
  test("text inside strings and nested CSS rules is ignored", () => {
    expect(parseEntry(`.example { content: "@teacss;"; }\n"@teacss;"`).hasTeacss).toEqual(false);
  });
  test("similarly named at-rules do not match entry directives", () => {
    expect(parseEntry(`@presets-extra "x"; @source-map "x"; @custom_media { --c: x; } @teacss-other;`)).toEqual({ presets: [], sources: [], custom: [], shortcuts: [], safelist: [], hasTeacss: false });
  });
  test("only an empty statement is an entry placeholder", () => {
    expect(parseEntry(`@teacss utilities; @teacss { color: red; }`)).toEqual({ presets: [], sources: [], custom: [], shortcuts: [], safelist: [], hasTeacss: false });
    expect(parseEntry(`@teacss /* comment */;`).hasTeacss).toEqual(true);
  });
});

describe("parseEntry — ignores non-TeaCSS CSS", () => {
  test("directive-shaped text inside comments is ignored", () => {
    const out = parseEntry(`/*
@presets "ignored";
@source "./ignored/**";
@custom { --spacing: 9rem; }
@teacss;
*/`);
    expect(out).toEqual({ presets: [], sources: [], custom: [], shortcuts: [], safelist: [], hasTeacss: false });
  });
  test("native @import and plain rules are ignored", () => {
    const out = parseEntry(`@import "./reset.css";\n.foo { color: red }\n@media (min-width: 600px) { .bar { display: flex } }`);
    expect(out).toEqual({ presets: [], sources: [], custom: [], shortcuts: [], safelist: [], hasTeacss: false });
  });
  test("garbage input → empty result, no throw", () => {
    expect(parseEntry(`@@@ not css {{{`)).toEqual({ presets: [], sources: [], custom: [], shortcuts: [], safelist: [], hasTeacss: false });
  });
  test("@recipe is no longer a TeaCSS entry directive", () => {
    const out = parseEntry(`@recipe btn { @apply d:inline-flex p:4 rd:2x; }`);
    expect(out).toEqual({ presets: [], sources: [], custom: [], shortcuts: [], safelist: [], hasTeacss: false });
  });
});

describe("parseEntry — full entry", () => {
  test("the spec's index.css example", () => {
    const out = parseEntry(`
@import "./reset.css";
@presets "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx,html}";
@source "!./src/**/*.stories.tsx";

@custom {
  --color-brand-500: #3b82f6;
  --spacing: 0.25rem;
}
@custom dark { --color-slate-500: #94a3b8; }

@teacss;
`);
    expect(out.presets).toEqual(["@teacss/preset-standard"]);
    expect(out.sources).toEqual([
      { glob: "./src/**/*.{ts,tsx,html}", exclude: false },
      { glob: "./src/**/*.stories.tsx", exclude: true },
    ]);
    expect(out.custom).toEqual([
      {
        mode: undefined,
        declarations: [
          { property: "--color-brand-500", value: "#3b82f6" },
          { property: "--spacing", value: "0.25rem" },
        ],
      },
      { mode: "dark", declarations: [{ property: "--color-slate-500", value: "#94a3b8" }] },
    ]);
    expect(out.hasTeacss).toBe(true);
  });
});

describe("parseEntry — @shortcut", () => {
  test("name plus quoted expansion", () => {
    expect(parseEntry(`@shortcut popup-surface "p:1 rd:2x bg-color:gray-200@hover";`).shortcuts).toEqual([{ name: "popup-surface", expansion: "p:1 rd:2x bg-color:gray-200@hover" }]);
  });
  test("multiple, in source order, single quotes work too", () => {
    const out = parseEntry(`@shortcut a "p:1";\n@shortcut b 'm:2';`);
    expect(out.shortcuts).toEqual([
      { name: "a", expansion: "p:1" },
      { name: "b", expansion: "m:2" },
    ]);
  });
  test("rejects missing name, missing expansion, unquoted expansion, and trailing prelude content", () => {
    expect(parseEntry(`@shortcut "p:1";`).shortcuts).toEqual([]);
    expect(parseEntry(`@shortcut lonely;`).shortcuts).toEqual([]);
    expect(parseEntry(`@shortcut a p:1;`).shortcuts).toEqual([]);
    expect(parseEntry(`@shortcut a "p:1" extra;`).shortcuts).toEqual([]);
  });
  test("rejects names that are not bare classes — a property:value shape could shadow a built-in utility", () => {
    expect(parseEntry(`@shortcut p:4 "m:2";`).shortcuts).toEqual([]);
    expect(parseEntry(`@shortcut 'a' "p:1";`).shortcuts).toEqual([]);
    expect(parseEntry(`@shortcut "a" "p:1";`).shortcuts).toEqual([]);
    expect(parseEntry(`@shortcut <script> "p:1";`).shortcuts).toEqual([]);
    expect(parseEntry(`@shortcut a@hover "p:1";`).shortcuts).toEqual([]);
    expect(parseEntry(`@shortcut -leading "p:1";`).shortcuts).toEqual([]);
    expect(parseEntry(`@shortcut popup_surface "p:1";`).shortcuts).toEqual([{ name: "popup_surface", expansion: "p:1" }]);
  });
  test("no @shortcut → empty; text inside strings is ignored", () => {
    expect(parseEntry(`@teacss;`).shortcuts).toEqual([]);
    expect(parseEntry(`.x { content: '@shortcut fake "p:1"'; }`).shortcuts).toEqual([]);
  });
});

describe("parseEntry — @safelist", () => {
  test("quoted token list", () => {
    expect(parseEntry(`@safelist "bg-color:red-500 p:4@hover";`).safelist).toEqual(["bg-color:red-500 p:4@hover"]);
  });
  test("multiple directives accumulate in source order, single quotes work too", () => {
    expect(parseEntry(`@safelist "p:1";\n@safelist 'm:2@md';`).safelist).toEqual(["p:1", "m:2@md"]);
  });
  test("keeps group syntax verbatim for the resolver to expand", () => {
    expect(parseEntry(`@safelist "{bg-color:red-500;p:4}@hover";`).safelist).toEqual(["{bg-color:red-500;p:4}@hover"]);
  });
  test("rejects unquoted, empty, blank, and trailing-content preludes", () => {
    expect(parseEntry(`@safelist p:1;`).safelist).toEqual([]);
    expect(parseEntry(`@safelist "";`).safelist).toEqual([]);
    expect(parseEntry(`@safelist "   ";`).safelist).toEqual([]);
    expect(parseEntry(`@safelist "p:1" extra;`).safelist).toEqual([]);
    expect(parseEntry(`@safelist;`).safelist).toEqual([]);
  });
  test("no @safelist → empty; text inside strings and blocks is ignored", () => {
    expect(parseEntry(`@teacss;`).safelist).toEqual([]);
    expect(parseEntry(`.x { content: '@safelist "p:1"'; }`).safelist).toEqual([]);
    expect(parseEntry(`@safelist "p:1" { color: red; }`).safelist).toEqual([]);
  });
});

test("@custom values read an unquoted url() and an escape as one token", () => {
  for (const value of ["url(it's.png)", "url(http://x/*.png)", "url(a[b.png)", "a\\;b", 'a\\"b d']) {
    const { custom } = parseEntry(`@custom { --a-b: ${value}; --spacing-y: 1px; }`);
    expect(custom[0].declarations).toEqual([
      { property: "--a-b", value },
      { property: "--spacing-y", value: "1px" },
    ]);
  }
  expect(parseEntry(`@custom { --a-b: a\\" /* c */ url(/*.png) b; }`).custom[0].declarations[0].value).toBe(`a\\"   url(/*.png) b`);
});
