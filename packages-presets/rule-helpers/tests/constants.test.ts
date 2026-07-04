import { describe, expect, it } from "bun:test";
import { cssLengthUnits, globalKeywords } from "@teacss/rule-helpers";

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
});
