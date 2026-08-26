import { describe, expect, test } from "bun:test";
import { diagnoseCustom } from "./diagnoseCustom";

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

describe("diagnoseCustom — theme variants", () => {
  const BASE_THEME = { colors: { brand: { "500": "#0f766e" } }, radius: { md: "0.5rem" } };

  test("variant overriding an undeclared variable → undeclared-theme-variable at the property range", () => {
    const css = `@custom theme ocean { --color-accent-500: #fff; --radius-md: 0.75rem; }`;
    const out = diagnoseCustom(css, KEYS, BASE_THEME);
    expect(out).toHaveLength(1);
    expect(out[0].reason).toBe("undeclared-theme-variable");
    expect(out[0].property).toBe("--color-accent-500");
    expect(css.slice(out[0].start, out[0].end)).toBe("--color-accent-500");
  });

  test("a base @custom block in the same css counts as declared", () => {
    const css = `@custom { --color-accent-500: #38bdf8; }\n@custom theme ocean { --color-accent-500: #0ea5e9; }`;
    expect(diagnoseCustom(css, KEYS, BASE_THEME)).toEqual([]);
  });

  test("variant dark blocks get the same contract check", () => {
    const out = diagnoseCustom(`@custom theme ocean dark { --color-accent-500: #fff; }`, KEYS, BASE_THEME);
    expect(out.map((d) => d.reason)).toEqual(["undeclared-theme-variable"]);
  });

  test("without a base theme the contract check is off, namespace checks stay on", () => {
    const out = diagnoseCustom(`@custom theme ocean { --color-accent-500: #fff; --bogus: 1; }`, KEYS);
    expect(out.map((d) => d.reason)).toEqual(["unknown-prefix"]);
  });

  test("invalid theme prelude → block-level invalid-theme-prelude, declarations skipped", () => {
    const css = `@custom theme dark { --color-brand-500: #fff; --bogus: 1; }`;
    const out = diagnoseCustom(css, KEYS, BASE_THEME);
    expect(out).toHaveLength(1);
    expect(out[0].reason).toBe("invalid-theme-prelude");
    expect(out[0].property).toBe("theme dark");
    expect(css.slice(out[0].start, out[0].end)).toContain("theme dark");
  });

  test("bare `theme` and extra-word preludes are invalid too", () => {
    expect(diagnoseCustom(`@custom theme { --color-brand-500: #fff; }`, KEYS, BASE_THEME).map((d) => d.reason)).toEqual(["invalid-theme-prelude"]);
    expect(diagnoseCustom(`@custom theme ocean light { --color-brand-500: #fff; }`, KEYS, BASE_THEME).map((d) => d.reason)).toEqual(["invalid-theme-prelude"]);
  });
});
