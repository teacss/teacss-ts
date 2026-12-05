import { describe, expect, test } from "bun:test";
import { spliceEntry } from "./spliceEntry";

describe("spliceEntry", () => {
  test("@teacss is replaced by the layers", () => {
    expect(spliceEntry(`@teacss;`, `.a{color:red}`)).toBe(`.a{color:red}`);
  });

  test("@presets / @source / @shortcut / @custom are stripped; @recipe is left as ordinary unsupported CSS", () => {
    const out = spliceEntry(`@presets "standard";\n@source "./src/**";\n@shortcut popup-surface "p:1 rd:2x";\n@custom { --c: #fff; }\n@custom dark { --c: #111; }\n@recipe btn { @apply p:4; }\n@teacss;`, `LAYERS`);
    expect(out).not.toContain("@presets");
    expect(out).not.toContain("@source");
    expect(out).not.toContain("@custom");
    expect(out).not.toContain("/preset-standard");
    expect(out).toContain("@recipe");
    expect(out.match(/LAYERS/g)?.length).toBe(1);
  });

  test("hoists native at-rules in any case", () => {
    expect(spliceEntry(`.a{}\n@teacss;\n@IMPORT "x.css";\n@Charset "utf-8";`, `LAYERS`)).toBe(`@Charset "utf-8";\n@IMPORT "x.css";\n.a{}\nLAYERS\n\n`);
    expect(spliceEntry(`@LAYER a, b;\n@teacss;`, `LAYERS`)).toBe(`@LAYER a, b;\n\nLAYERS`);
  });

  test("hoists a final @import without a semicolon and ends it", () => {
    expect(spliceEntry(`@teacss;\n@import url(https://x.test/a.css)`, `LAYERS`)).toBe(`@import url(https://x.test/a.css);\nLAYERS\n`);
    expect(spliceEntry(`.a{}\n@teacss;\n@import "x.css" layer(b)  \n`, `LAYERS`)).toBe(`@import "x.css" layer(b);\n.a{}\nLAYERS\n`);
    expect(spliceEntry(`@teacss;\n@import "x.css" /* it's */`, `LAYERS`)).toBe(`@import "x.css" /* it's */;\nLAYERS\n`);
    for (const open of [`@import "x.css`, `@import url(x.css`, `@import "x.css" layer(b`, `@import "x.css" /* note`, `@import "x.css" \\`]) {
      expect(spliceEntry(`@teacss;\n${open}`, `LAYERS`)).toBe(`LAYERS\n${open}`);
    }
  });

  test("finds @teacss past a preprocessor's // comments and line breaks", () => {
    expect(spliceEntry(`// Global styles\n@teacss;\n.a { color: red; }\n`, `LAYERS`, "braced")).toBe(`// Global styles\nLAYERS\n.a { color: red; }\n`);
    expect(spliceEntry(`@teacss;\n@import "a.css" // note`, `LAYERS`, "braced")).toBe(`@import "a.css"; // note\nLAYERS\n`);
    expect(spliceEntry(`$gap = 4px\n@teacss;\n`, `LAYERS`, "indented")).toBe(`$gap = 4px\nLAYERS\n`);
  });

  test("@safelist is stripped from the final stylesheet", () => {
    const out = spliceEntry(`@safelist "bg-color:red-500 {p:4;m:2}@hover";\n@teacss;`, `LAYERS`);
    expect(out).not.toContain("@safelist");
    expect(out).not.toContain("bg-color:red-500");
    expect(out.match(/LAYERS/g)?.length).toBe(1);
  });

  test("@radius is stripped from the final stylesheet", () => {
    expect(spliceEntry(`@presets "standard";\n@radius small;\n@teacss;`, `LAYERS`)).toBe(`\n\nLAYERS`);
    expect(spliceEntry(`@teacss;\n@radius large`, `LAYERS`)).toBe(`LAYERS\n`);
  });

  test("@teacss inside a quoted @presets package name is not replaced", () => {
    const out = spliceEntry(`@presets "standard";\n@teacss;`, `LAYERS`);
    expect(out).toBe(`\nLAYERS`);
  });

  test("directive text in comments, strings, and nested rules is left untouched", () => {
    const input = `/* @presets "comment"; @teacss; */
.example { content: '@source "nested"; @teacss;'; }
@media (width > 40rem) { @custom { --spacing: 2rem; } @teacss; }
@teacss;`;

    expect(spliceEntry(input, "LAYERS")).toEqual(`/* @presets "comment"; @teacss; */
.example { content: '@source "nested"; @teacss;'; }
@media (width > 40rem) { @custom { --spacing: 2rem; } @teacss; }
LAYERS`);
  });

  test("similarly named at-rules are left untouched", () => {
    const input = `@presets-extra "x"; @source-map "x"; @custom-media --wide (width > 40rem); @teacss-other;`;
    expect(spliceEntry(input, "LAYERS")).toEqual(input);
  });

  test("comments count as whitespace in the placeholder prelude", () => {
    expect(spliceEntry(`@teacss /* placeholder */;`, "LAYERS")).toEqual("LAYERS");
  });

  test("balanced directive bodies and quoted semicolons are consumed exactly", () => {
    const input = `@import url("data:text/css,.x{content:';'}");
@custom { --image: url("data:image/svg+xml,<svg>{x}</svg>"); }
@teacss;`;
    expect(spliceEntry(input, "LAYERS")).toEqual(`@import url("data:text/css,.x{content:';'}");


LAYERS`);
  });

  test("native @import is hoisted to the top", () => {
    const out = spliceEntry(`@presets "x";\n@import "./reset.css";\n@teacss;`, `LAYERS`);
    expect(out.startsWith(`@import "./reset.css";`)).toBe(true);
    // appears once (hoisted, original removed)
    expect(out.match(/@import/g)?.length).toBe(1);
  });

  test("keeps @charset before hoisted native @import rules", () => {
    const out = spliceEntry(`@charset "UTF-8";\n@presets "x";\n@import "./reset.css";\n@teacss;`, "LAYERS");

    expect(out.indexOf('@charset "UTF-8";') < out.indexOf('@import "./reset.css";')).toEqual(true);
    expect(out.match(/@charset/g)?.length).toEqual(1);
    expect(out.match(/@import/g)?.length).toEqual(1);
  });

  test("plain CSS rules are kept in place", () => {
    const out = spliceEntry(`@presets "x";\n.foo { color: red }\n@teacss;`, `LAYERS`);
    expect(out).toContain(".foo { color: red }");
    expect(out).toContain("LAYERS");
    expect(out).not.toContain("@presets");
  });

  test("no @teacss → directives stripped, no layers injected", () => {
    const out = spliceEntry(`@custom { --c: #fff; }\n.foo{color:red}`, `LAYERS`);
    expect(out).not.toContain("@custom");
    expect(out).not.toContain("LAYERS");
    expect(out).toContain(".foo{color:red}");
  });

  test("full entry → hoisted import + layers, directives gone", () => {
    const out = spliceEntry(
      `@import "./reset.css";
@presets "standard";
@source "./src/**/*.{ts,tsx}";
@custom {
  --color-brand-500: #3b82f6;
}
@custom dark { --color-slate-500: #94a3b8; }
@teacss;`,
      `:root{--color-brand-500:#3b82f6}`,
    );
    expect(out.startsWith(`@import "./reset.css";`)).toBe(true);
    expect(out).toContain(`:root{--color-brand-500:#3b82f6}`);
    expect(out).not.toContain("@presets");
    expect(out).not.toContain("@source");
    expect(out).not.toContain("@custom");
    expect(out).not.toContain("@teacss");
  });

  test("malformed input → returned unchanged (no throw)", () => {
    const input = `@@@ not css {{{`;
    expect(spliceEntry(input, `LAYERS`)).toBe(input);
  });
});

test("leading @layer statements hoist with imports in source order", () => {
  expect(spliceEntry(`@layer a, b;\n@import "x.css" layer(b);\n@teacss;`, "G")).toBe(`@layer a, b;\n@import "x.css" layer(b);\n\n\nG`);
  expect(spliceEntry(`@charset "utf-8";\n/* c */\n@presets "standard";\n@layer a;\n@import "x.css";\n@layer b;\n@import "y.css";\n@teacss;`, "G")).toBe(`@charset "utf-8";\n@layer a;\n@import "x.css";\n@layer b;\n@import "y.css";\n\n/* c */\n\n\n\n\n\nG`);
  expect(spliceEntry(`.a{color:red}\n@layer a;\n@import "x.css";\n@teacss;`, "G")).toBe(`@import "x.css";\n.a{color:red}\n@layer a;\n\nG`);
  expect(spliceEntry(`@teacss;\n@layer a;\n@import "x.css";`, "G")).toBe(`@import "x.css";\nG\n@layer a;\n`);
  expect(spliceEntry(`@layer a { .b{color:red} }\n@layer c;\n@import "x.css";\n@teacss;`, "G")).toBe(`@import "x.css";\n@layer a { .b{color:red} }\n@layer c;\n\nG`);
});

test("all six role declarations and alias statements are consumed without affecting ordinary CSS", () => {
  const roles = ["primary", "neutral", "success", "warning", "failure", "general"];
  const css = roles.map((role) => `@${role} "red,blue";`).join("") + '@custom focused "primary"; @custom office "indigo";.keep{color:red}@teacss;';
  expect(spliceEntry(css, ".p{padding:1px}")).toBe(" .keep{color:red}.p{padding:1px}");
});
