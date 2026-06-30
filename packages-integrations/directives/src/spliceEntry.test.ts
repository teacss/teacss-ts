import { describe, expect, test } from "bun:test";
import { spliceEntry } from "./spliceEntry";

describe("spliceEntry", () => {
  test("@teacss is replaced by the layers", () => {
    expect(spliceEntry(`@teacss;`, `.a{color:red}`)).toBe(`.a{color:red}`);
  });

  test("@preset / @source / @custom are stripped; @recipe is left as ordinary unsupported CSS", () => {
    const out = spliceEntry(`@preset "@teacss/preset-standard";\n@source "./src/**";\n@custom { --c: #fff; }\n@custom dark { --c: #111; }\n@recipe btn { @apply p:4; }\n@teacss;`, `LAYERS`);
    expect(out).not.toContain("@preset");
    expect(out).not.toContain("@source");
    expect(out).not.toContain("@custom");
    expect(out).not.toContain("/preset-standard");
    expect(out).toContain("@recipe");
    expect(out.match(/LAYERS/g)?.length).toBe(1);
  });

  test("@teacss inside a quoted @preset package name is not replaced", () => {
    const out = spliceEntry(`@preset "@teacss/preset-standard";\n@teacss;`, `LAYERS`);
    expect(out).toBe(`\nLAYERS`);
  });

  test("native @import is hoisted to the top", () => {
    const out = spliceEntry(`@preset "x";\n@import "./reset.css";\n@teacss;`, `LAYERS`);
    expect(out.startsWith(`@import "./reset.css";`)).toBe(true);
    // appears once (hoisted, original removed)
    expect(out.match(/@import/g)?.length).toBe(1);
  });

  test("plain CSS rules are kept in place", () => {
    const out = spliceEntry(`@preset "x";\n.foo { color: red }\n@teacss;`, `LAYERS`);
    expect(out).toContain(".foo { color: red }");
    expect(out).toContain("LAYERS");
    expect(out).not.toContain("@preset");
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
@preset "@teacss/preset-standard";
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
    expect(out).not.toContain("@preset");
    expect(out).not.toContain("@source");
    expect(out).not.toContain("@custom");
    expect(out).not.toContain("@teacss");
  });

  test("malformed input → returned unchanged (no throw)", () => {
    const input = `@@@ not css {{{`;
    expect(spliceEntry(input, `LAYERS`)).toBe(input);
  });
});
