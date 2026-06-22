import { describe, expect, it } from "bun:test";
import { h } from "@teacss/rule-helpers";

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
