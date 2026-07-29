import { describe, expect, it } from "bun:test";
import { cssLengthUnits, globalKeywords, unitOnlyRE } from "@teacss/rule-helpers";

describe("shared constants", () => {
  it("exports global CSS keywords", () => {
    expect(globalKeywords).toEqual(["inherit", "initial", "revert", "revert-layer", "unset"]);
  });

  it("exports reusable CSS length units", () => {
    expect(cssLengthUnits).toEqual([
      "px",
      "pt",
      "pc",
      "in",
      "cm",
      "mm",
      "q",
      "rpx",
      "%",
      "em",
      "rem",
      "ex",
      "rex",
      "ch",
      "rch",
      "cap",
      "rcap",
      "ic",
      "ric",
      "lh",
      "rlh",
      "vw",
      "vh",
      "vi",
      "vb",
      "vmin",
      "vmax",
      "svw",
      "svh",
      "svi",
      "svb",
      "svmin",
      "svmax",
      "lvw",
      "lvh",
      "lvi",
      "lvb",
      "lvmin",
      "lvmax",
      "dvw",
      "dvh",
      "dvi",
      "dvb",
      "dvmin",
      "dvmax",
      "cqw",
      "cqh",
      "cqi",
      "cqb",
      "cqmin",
      "cqmax",
    ]);
  });

  it("keeps the public unit-only matcher capture", () => {
    expect(unitOnlyRE.exec("px")?.[1]).toEqual("px");
    expect(unitOnlyRE.exec("SVH")?.[1]).toEqual("SVH");
  });
});
