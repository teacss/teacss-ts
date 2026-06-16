import { describe, expect, it } from "bun:test";
import * as constants from "../constants";
import { h, hyphenToSpace, makeStaticRules, resolveThemeVariable } from "./index";

describe("value handler", () => {
  it("bracket math function", () => {
    expect(h.bracket("[calc(1-2)]")).toEqual("calc(1 - 2)");
    expect(h.bracket("[min(1-2)]")).toEqual("min(1 - 2)");
    expect(h.bracket("[max(1-2)]")).toEqual("max(1 - 2)");
    expect(h.bracket("[clamp(1-2)]")).toEqual("clamp(1 - 2)");

    expect(h.bracket("[calc(1+2)]")).toEqual("calc(1 + 2)");
    expect(h.bracket("[calc(1/2)]")).toEqual("calc(1 / 2)");
    expect(h.bracket("[calc(1*2)]")).toEqual("calc(1 * 2)");

    expect(h.bracket("[calc(var(--min-width)_-_2_*_var(--col-gap))]")).toEqual("calc(var(--min-width) - 2 * var(--col-gap))");
  });

  it("bracket curly", () => {
    expect(h.bracket("[foo][bar]")).toEqual(undefined);
    expect(h.bracket("[[]]")).toEqual("[]");
    expect(h.bracket("[]]")).toEqual(undefined);
    expect(h.bracket("[]][[]]]]")).toEqual(undefined);
    expect(h.bracket("[[][[[]]]]")).toEqual("[][[[]]]");
  });

  it("bracket underscore", () => {
    expect(h.bracket("[a_b]")).toEqual("a b");
    expect(h.bracket("[a\\_b]")).toEqual("a_b");
    expect(h.bracket("[_b_only]")).toEqual(" b only");
    expect(h.bracket("[\\_b]")).toEqual("_b");
    expect(h.bracket("[url(a_b)]")).toEqual("url(a_b)");
    expect(h.bracket("[url(a\\_b)]")).toEqual("url(a\\_b)");
    expect(h.bracket("[var(--A_B)]")).toEqual("var(--A B)");
    expect(h.bracket("[var(--A\\_B)]")).toEqual("var(--A_B)");
  });

  it("bracket string-type", () => {
    expect(h.bracket("[string:a_b]")).toEqual("a b");
    expect(h.bracket("[string:a\\_b]")).toEqual("a_b");
    expect(h.bracket('[string:attr(data-label)_":_"]')).toEqual('attr(data-label) ": "');
  });

  it("bracket quoted-type", () => {
    expect(h.bracket("[quoted:a_b]")).toEqual('"a b"');
    expect(h.bracket("[quoted:a\\_b]")).toEqual('"a_b"');
    expect(h.bracket("[quoted:'with-\\,-'-and-\"]")).toMatchInlineSnapshot(`""'with-\\\\,-'-and-\\"""`);
  });

  it("handler resolves numbers using numberWithUnit", () => {
    // normalizations
    expect(h.numberWithUnit("10unknown")).toEqual(undefined);
    expect(h.numberWithUnit("10 unknown")).toEqual(undefined);
    expect(h.numberWithUnit("10 px")).toEqual(undefined);
    expect(h.numberWithUnit("10px")).toEqual("10px");
    expect(h.numberWithUnit("10.0px")).toEqual("10px");
    expect(h.numberWithUnit("0px")).toEqual("0px");
    expect(h.numberWithUnit(".1px")).toEqual("0.1px");
    expect(h.numberWithUnit(".20px")).toEqual("0.2px");
    expect(h.numberWithUnit("00.30px")).toEqual("0.3px");
    expect(h.numberWithUnit("01.40px")).toEqual("1.4px");

    // no default value
    expect(h.numberWithUnit("10")).toEqual(undefined);

    // units
    const units = [
      "pt",
      "pc",
      "%",

      "rem",
      "em",
      "rex",
      "ex",
      "rcap",
      "cap",
      "rch",
      "ch",
      "ric",
      "ic",
      "rlh",
      "lh",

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

      "in",
      "cm",
      "mm",
      "rpx",
    ];

    expect(units.map((y) => h.numberWithUnit(`12.34${y}`))).toEqual(units.map((y) => `12.34${y}`));
  });

  it("handler resolves numbers using time", () => {
    // normalizations
    expect(h.time("10unknown")).toEqual(undefined);
    expect(h.time("10 unknown")).toEqual(undefined);
    expect(h.time("10 ms")).toEqual(undefined);
    expect(h.time("10ms")).toEqual("10ms");
    expect(h.time("10.0ms")).toEqual("10ms");
    expect(h.time("0ms")).toEqual("0ms");
    expect(h.time("0")).toEqual("0s");
    expect(h.time(".1ms")).toEqual("0.1ms");
    expect(h.time(".20ms")).toEqual("0.2ms");
    expect(h.time("00.30ms")).toEqual("0.3ms");
    expect(h.time("01.40ms")).toEqual("1.4ms");

    // default value
    expect(h.time("10")).toEqual("10ms");

    // units
    const units = ["ms", "s"];

    expect(units.map((y) => h.time(`12.34${y}`))).toEqual(units.map((y) => `12.34${y}`));
  });

  it("handler resolves numbers using degree", () => {
    // normalizations
    expect(h.degree("10unknown")).toEqual(undefined);
    expect(h.degree("10 unknown")).toEqual(undefined);
    expect(h.degree("10 deg")).toEqual(undefined);
    expect(h.degree("10deg")).toEqual("10deg");
    expect(h.degree("10.0deg")).toEqual("10deg");
    expect(h.degree("0deg")).toEqual("0deg");
    expect(h.degree("0")).toEqual("0");
    expect(h.degree(".1deg")).toEqual("0.1deg");
    expect(h.degree(".20deg")).toEqual("0.2deg");
    expect(h.degree("00.30deg")).toEqual("0.3deg");
    expect(h.degree("01.40deg")).toEqual("1.4deg");

    // default value
    expect(h.degree("10")).toEqual("10deg");

    // units
    const units = ["deg", "rad", "grad", "turn"];

    expect(units.map((y) => h.degree(`12.34${y}`))).toEqual(units.map((y) => `12.34${y}`));
  });
});

describe("static rule helpers", () => {
  it("resolves theme variable references with fast string and array keys", () => {
    const theme = {
      spacing: {
        "1x": "0.25rem",
        "inset-sm": "1rem",
      },
      preflightBase: {
        "--ignored": 1,
      },
    };

    expect(resolveThemeVariable(theme, "spacing", "1x")).toEqual("var(--spacing-1x)");
    expect(resolveThemeVariable(theme, "spacing", ["inset", "sm"])).toEqual("var(--spacing-inset-sm)");
  });

  it("passes through raw theme values when configured as passthrough keys", () => {
    const theme = {
      spacing: {
        auto: "auto",
        DEFAULT: ["0.5rem", "1rem"],
      },
    };

    expect(resolveThemeVariable(theme, "spacing", "auto")).toEqual("auto");
    expect(resolveThemeVariable(theme, "spacing", "DEFAULT")).toEqual("0.5rem 1rem");
  });

  it("allows overriding the emitted css variable prefix", () => {
    const theme = {
      spacing: {
        "1x": "0.25rem",
      },
    };

    expect(resolveThemeVariable(theme, "spacing", "1x", "theme")).toEqual("var(--theme-1x)");
  });

  it("converts hyphenated keys to space-separated values", () => {
    expect(hyphenToSpace(["light-dark", "only-dark", "only-light"])).toEqual({
      "light-dark": "light dark",
      "only-dark": "only dark",
      "only-light": "only light",
    });
  });

  it("infers property from name", () => {
    expect(makeStaticRules("cursor", ["pointer"])).toEqual([["cursor:pointer", { cursor: "pointer" }]]);
  });

  it("uses a property different from the name", () => {
    expect(makeStaticRules("scroll", ["smooth"], { property: "scroll-behavior" })).toEqual([["scroll:smooth", { "scroll-behavior": "smooth" }]]);
  });

  it("creates rules for shorthand aliases", () => {
    expect(makeStaticRules(["pointer-events", "pev"], ["none"])).toEqual([
      ["pointer-events:none", { "pointer-events": "none" }],
      ["pev:none", { "pointer-events": "none" }],
    ]);
  });

  it("creates a single fixed rule", () => {
    expect(makeStaticRules("clearfix", [""], { valueMap: { "": { clear: "both" } } })).toEqual([["clearfix", { clear: "both" }]]);
  });

  it("creates rules with mapped values", () => {
    const rules = makeStaticRules("resize", constants.resizeValues, { valueMap: { x: "horizontal" } });

    expect(rules.find(([selector]) => selector === "resize:inherit")).toEqual(["resize:inherit", { resize: "inherit" }]);
    expect(rules.find(([selector]) => selector === "resize:x")).toEqual(["resize:x", { resize: "horizontal" }]);
  });

  it("maps values with a function", () => {
    expect(makeStaticRules("display", ["hidden"], { valueMap: (value) => (value === "hidden" ? "none" : value) })).toEqual([["display:hidden", { display: "none" }]]);
  });

  it("creates fixed rules for aliases", () => {
    expect(makeStaticRules(["sr", "screen-reader"], ["visible"], { valueMap: { visible: { position: "static" } } })).toEqual([
      ["sr:visible", { position: "static" }],
      ["screen-reader:visible", { position: "static" }],
    ]);
  });

  it("passes meta to fixed rules", () => {
    const meta = { layer: "utilities" };

    expect(makeStaticRules("clearfix", [""], { valueMap: { "": { clear: "both" } }, meta })).toEqual([["clearfix", { clear: "both" }, meta]]);
  });

  it("passes meta to generated static rules", () => {
    const meta = { layer: "utilities" };

    expect(makeStaticRules("cursor", ["pointer"], { meta })).toEqual([["cursor:pointer", { cursor: "pointer" }, meta]]);
  });

  it("throws when property is empty for generated declarations", () => {
    expect(() => makeStaticRules("cursor", ["pointer"], { property: "" })).toThrow("makeStaticRules requires a non-empty property");
  });

  it("defaults property to the first prefix when omitted", () => {
    expect(makeStaticRules("cursor", ["pointer"])).toEqual([["cursor:pointer", { cursor: "pointer" }]]);
  });

  it("emits the first prefix then the rest", () => {
    expect(makeStaticRules(["cursor", "c"], ["pointer"])).toEqual([
      ["cursor:pointer", { cursor: "pointer" }],
      ["c:pointer", { cursor: "pointer" }],
    ]);
  });

  it("ignores empty names", () => {
    expect(makeStaticRules(["", "sr"], ["visible"], { valueMap: { visible: { position: "static" } } })).toEqual([["sr:visible", { position: "static" }]]);
  });

  it("accepts fixed bodies in makeStaticRules", () => {
    expect(
      makeStaticRules(["screen-reader", "sr"], ["only", "visible"], {
        valueMap: {
          only: { position: "absolute" },
          visible: { position: "static" },
        },
      }),
    ).toEqual([
      ["screen-reader:only", { position: "absolute" }],
      ["screen-reader:visible", { position: "static" }],
      ["sr:only", { position: "absolute" }],
      ["sr:visible", { position: "static" }],
    ]);
  });

  it("also emits bare value classes when names include false", () => {
    // Global keywords are always skipped in bare mode; `bareExclude` skips `none` too.
    expect(makeStaticRules(["display", "d", false], ["flex", "none", "hidden", "inherit"], { valueMap: { hidden: "none" }, bareExclude: ["none"] })).toEqual([
      ["display:flex", { display: "flex" }],
      ["display:none", { display: "none" }],
      ["display:hidden", { display: "none" }],
      ["display:inherit", { display: "inherit" }],
      ["d:flex", { display: "flex" }],
      ["d:none", { display: "none" }],
      ["d:hidden", { display: "none" }],
      ["d:inherit", { display: "inherit" }],
      // bare classes follow; `inherit` (global) and `none` (bareExclude) are skipped
      ["flex", { display: "flex" }],
      ["hidden", { display: "none" }],
    ]);
  });

  it("always skips global keywords in bare mode even without bareExclude", () => {
    expect(makeStaticRules(["position", false], ["absolute", "inherit"])).toEqual([
      ["position:absolute", { position: "absolute" }],
      ["position:inherit", { position: "inherit" }],
      ["absolute", { position: "absolute" }],
    ]);
  });
});
