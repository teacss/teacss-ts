import { describe, expect, test } from "bun:test";
import { customToTheme } from "./customToTheme";
import { diagnoseCustom } from "./diagnoseCustom";
import { parseEntry } from "./parseEntry";

const KEYS = ["colors", "semanticColors", "spacing", "radius", "fontFamily"];

describe("diagnoseCustom", () => {
  test("valid vars → no diagnostics", () => {
    expect(diagnoseCustom(`@custom { --color-brand-500: #fff; --color-background: #fff; --spacing: 0.25rem; --radius-1x: 4px; }`, KEYS)).toEqual([]);
  });

  test("unknown prefix → diagnostic at the property range", () => {
    const css = `@custom { --totally-random: 1; }`;
    const out = diagnoseCustom(css, KEYS);
    expect(out).toHaveLength(1);
    expect(out[0].property).toBe("--totally-random");
    expect(out[0].reason).toBe("unknown-prefix");
    // range points at the property name in the source
    expect(css.slice(out[0].start, out[0].end)).toBe("--totally-random");
    expect(out[0].message).toBe('@custom var "--totally-random" matches no theme namespace — ignored (not registered and not emitted); define application variables in native CSS.');
  });

  test("illegal color step → diagnostic", () => {
    const out = diagnoseCustom(`@custom { --color-brand-250: #fff; }`, KEYS);
    expect(out).toHaveLength(1);
    expect(out[0].reason).toBe("illegal-color-step");
    expect(out[0].property).toBe("--color-brand-250");
  });

  test("mixed valid + invalid → only the invalid ones, ranges correct", () => {
    const css = `@custom {\n  --color-brand-500: #fff;\n  --nope-1: x;\n}`;
    const out = diagnoseCustom(css, KEYS);
    expect(out.map((d) => d.property)).toEqual(["--nope-1"]);
    expect(css.slice(out[0].start, out[0].end)).toBe("--nope-1");
  });

  test("diagnostics inside @custom dark {} too", () => {
    const out = diagnoseCustom(`@custom dark { --bogus: 1; }`, KEYS);
    expect(out.map((d) => d.property)).toEqual(["--bogus"]);
  });

  test("non-@custom CSS is ignored", () => {
    expect(diagnoseCustom(`:root { --totally-random: 1; }\n.foo { color: red }`, KEYS)).toEqual([]);
  });

  test("commented and nested @custom text is ignored", () => {
    const css = `/* @custom { --commented-out: 1; } */
.example { content: "@custom { --inside-string: 1; }"; }
@media (width > 40rem) { @custom { --inside-media: 1; } }
@custom { --spacing: 0.25rem; }`;
    expect(diagnoseCustom(css, KEYS)).toEqual([]);
  });

  test("@custom-shaped text inside an at-rule prelude is ignored", () => {
    expect(diagnoseCustom(`@supports selector(@custom dark) { --bogus: 1; }`, KEYS)).toEqual([]);
  });

  test("continues after balanced braces and semicolons in a value", () => {
    const css = `@custom {
  --font-family-display: "Tea; Serif";
  --spacing: var(--fallback, { compact: 1; });
  --unknown-after-value: 1;
}`;
    const out = diagnoseCustom(css, KEYS);
    expect(out.map((diagnostic) => diagnostic.property)).toEqual(["--unknown-after-value"]);
    expect(css.slice(out[0].start, out[0].end)).toEqual("--unknown-after-value");
  });

  test("does not diagnose custom-property text inside another declaration value", () => {
    const css = `@custom { color: var(--not-a-declaration: red); --spacing: 0.25rem; }`;
    expect(diagnoseCustom(css, KEYS)).toEqual([]);
  });

  test("malformed input → no throw, empty", () => {
    expect(diagnoseCustom(`@@@ not css {{{`, KEYS)).toEqual([]);
  });
});

describe("diagnoseCustom — retired themes", () => {
  test("all theme preludes report a migration diagnostic at the header", () => {
    for (const prelude of ["theme", "theme ocean", "theme ocean dark", "theme ocean light", "theme dark", "theme Ocean", "theme ocean dark extra"]) {
      const css = `@custom ${prelude} { --color-brand-500: red; --bogus: 1; }`;
      const out = diagnoseCustom(css, KEYS);
      expect(out).toHaveLength(1);
      expect(out[0].reason).toBe("removed-theme");
      expect(css.slice(out[0].start, out[0].end)).toBe(`@custom ${prelude} `);
      expect(out[0].message).toContain("removed");
    }
    expect(diagnoseCustom("@custom theme-dark { --color-brand-500: red; }", KEYS)).toEqual([]);
  });

  test("a non-color scale in a mode block → diagnostic at the property range", () => {
    const css = `@custom dark { --color-brand-500: #000; --spacing-x: 8.25px; } @custom { --spacing-x: 4px; }`;
    const out = diagnoseCustom(css, KEYS);
    expect(out.map(({ property, reason }) => [property, reason])).toEqual([["--spacing-x", "mode-non-color"]]);
    expect(css.slice(out[0].start, out[0].end)).toBe("--spacing-x");
    expect(out[0].message).toContain("colors only");
  });

  test("a name with an underscore, a non-ASCII or an invalid character is classified, not dropped", () => {
    const css = `@custom { --foo_bar: 1; --spacing_x: 2; --spacing-a.b: 3; --: 4; --radius-大: 5px; --spacing-x /* c */: 6px; }`;
    expect(diagnoseCustom(css, KEYS).map(({ property, reason }) => [property, reason])).toEqual([
      ["--foo_bar", "unknown-prefix"],
      ["--spacing_x", "unknown-prefix"],
      ["--spacing-a.b", "unknown-prefix"],
      ["--", "unknown-prefix"],
    ]);
    const { theme, unknown } = customToTheme(parseEntry(css).custom, KEYS);
    expect(unknown).toEqual(["--foo_bar", "--spacing_x", "--spacing-a.b", "--"]);
    expect(theme).toEqual({ radius: { 大: "5px" }, spacing: { x: "6px" } });
  });
});
