import { describe, expect, test } from "bun:test";
import { diagnoseCustom } from "./diagnoseCustom";

const KEYS = ["paletteColors", "semanticColors", "spacing", "radius", "fontFamily"];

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

  test("malformed input → no throw, empty", () => {
    expect(diagnoseCustom(`@@@ not css {{{`, KEYS)).toEqual([]);
  });
});
