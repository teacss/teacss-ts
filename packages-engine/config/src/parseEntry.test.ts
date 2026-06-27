import { describe, expect, test } from "bun:test";
import { parseEntry } from "./parseEntry";

describe("parseEntry — @preset", () => {
  test("single specifier", () => {
    expect(parseEntry(`@preset "@teacss/preset-standard";`).presets).toEqual(["@teacss/preset-standard"]);
  });
  test("multiple, in source order", () => {
    const out = parseEntry(`@preset "@teacss/preset-standard";\n@preset "./my-preset.ts";`);
    expect(out.presets).toEqual(["@teacss/preset-standard", "./my-preset.ts"]);
  });
  test("single quotes work too", () => {
    expect(parseEntry(`@preset '@teacss/preset-standard';`).presets).toEqual(["@teacss/preset-standard"]);
  });
  test("no @preset → empty", () => {
    expect(parseEntry(`@teacss;`).presets).toEqual([]);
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
});

describe("parseEntry — @custom", () => {
  test("base block declarations", () => {
    const out = parseEntry(`@custom {\n  --color-brand-500: #7c3aed;\n  --spacing: 0.25rem;\n}`);
    expect(out.custom).toEqual([
      {
        mode: undefined,
        declarations: [
          { property: "--color-brand-500", value: "#7c3aed" },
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
});

describe("parseEntry — @teacss", () => {
  test("present", () => {
    expect(parseEntry(`@teacss;`).hasTeacss).toBe(true);
  });
  test("absent", () => {
    expect(parseEntry(`@custom { --c: #fff; }`).hasTeacss).toBe(false);
  });
});

describe("parseEntry — ignores non-TeaCSS CSS", () => {
  test("native @import and plain rules are ignored", () => {
    const out = parseEntry(`@import "./reset.css";\n.foo { color: red }\n@media (min-width: 600px) { .bar { display: flex } }`);
    expect(out).toEqual({ presets: [], sources: [], custom: [], recipes: [], hasTeacss: false });
  });
  test("garbage input → empty result, no throw", () => {
    expect(parseEntry(`@@@ not css {{{`)).toEqual({ presets: [], sources: [], custom: [], recipes: [], hasTeacss: false });
  });
});

describe("parseEntry — @recipe", () => {
  test("name + @apply tokens", () => {
    const out = parseEntry(`@recipe btn { @apply inline-flex p:4 rounded:2x; }`);
    expect(out.recipes).toEqual([{ name: "btn", tokens: "inline-flex p:4 rounded:2x" }]);
  });
  test("multiple @apply in one block are joined", () => {
    const out = parseEntry(`@recipe btn { @apply p:4; @apply bg-color:red-500; }`);
    expect(out.recipes).toEqual([{ name: "btn", tokens: "p:4 bg-color:red-500" }]);
  });
  test("multiple recipes, in source order", () => {
    const out = parseEntry(`@recipe a { @apply p:4; }\n@recipe b { @apply m:2; }`);
    expect(out.recipes).toEqual([
      { name: "a", tokens: "p:4" },
      { name: "b", tokens: "m:2" },
    ]);
  });
  test("empty / no-@apply block → empty tokens", () => {
    expect(parseEntry(`@recipe x {}`).recipes).toEqual([{ name: "x", tokens: "" }]);
  });
});

describe("parseEntry — full entry", () => {
  test("the spec's index.css example", () => {
    const out = parseEntry(`
@import "./reset.css";
@preset "@teacss/preset-standard";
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
