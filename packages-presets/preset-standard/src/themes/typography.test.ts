import { describe, expect, it } from "bun:test";
import { resetPreflightCSS } from "../preflights/reset";
import { fontFamily } from "./typography";

// Dense layout profile (teacss-rs notes/specs/v20.1-dense-layout-profile.md §3.2): Chinese is a
// default, not an exception. Latin glyphs stay on Geist; Han glyphs fall back
// to the platform's simplified Chinese face before the generic families.
describe("default font stacks", () => {
  const han = ["'PingFang SC'", "'Hiragino Sans GB'", "'Microsoft YaHei'", "'Source Han Sans SC'", "'Noto Sans CJK SC'"];

  it("puts simplified Chinese faces after Geist and its metric fallback in sans", () => {
    const families = fontFamily.sans.split(", ");
    expect(families[0]).toBe("'Geist Sans'");
    expect(families[1]).toBe("'Geist Sans Fallback'");
    expect(families.slice(2, 7)).toEqual(han);
    expect(families.indexOf("system-ui")).toBeGreaterThan(5);
  });

  it("keeps Chinese comments in code off serif fallbacks", () => {
    const families = fontFamily.mono.split(", ");
    expect(families[0]).toBe("'Geist Mono'");
    for (const face of ["'PingFang SC'", "'Microsoft YaHei'", "'Noto Sans CJK SC'"]) expect(families.indexOf(face)).toBeGreaterThan(families.indexOf("'Courier New'"));
    expect(families.at(-1)).toBe("monospace");
  });

  it("keeps the reset's fallback stacks identical to the theme", () => {
    expect(resetPreflightCSS).toContain(`var(--font-family-sans, ${fontFamily.sans})`);
    expect(resetPreflightCSS).toContain(`var(--font-family-mono, ${fontFamily.mono})`);
  });
});
