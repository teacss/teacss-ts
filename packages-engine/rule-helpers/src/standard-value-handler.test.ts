import { describe, expect, it } from "bun:test";
import { h } from "./standard-value-handler";

function assertTypeContracts() {
  const bracketResult: string | undefined = h.bracket("[10px]");
  const numberResult: number | undefined = h.number("3");
  const combinedResult: string | number | undefined = h.bracket.number("3");
  void [bracketResult, numberResult, combinedResult];

  // @ts-expect-error Value-handler chain metadata is readonly.
  h.number.__options.sequence.push("px");
}
void assertTypeContracts;

describe("value handler", () => {
  it("keeps numeric handler results in its callable contract", () => {
    const numberHandler = h.number;
    const numericResult: ReturnType<typeof numberHandler> = 3;

    expect(numberHandler("3")).toEqual(3);
    expect(numericResult).toEqual(3);
  });

  it("bracket math function", () => {
    expect(h.bracket("[calc(1-2)]")).toEqual("calc(1 - 2)");
    expect(h.bracket("[min(1-2)]")).toEqual("min(1 - 2)");
    expect(h.bracket("[max(1-2)]")).toEqual("max(1 - 2)");
    expect(h.bracket("[clamp(1-2)]")).toEqual("clamp(1 - 2)");

    expect(h.bracket("[calc(1+2)]")).toEqual("calc(1 + 2)");
    expect(h.bracket("[calc(1/2)]")).toEqual("calc(1 / 2)");
    expect(h.bracket("[calc(1*2)]")).toEqual("calc(1 * 2)");

    expect(h.bracket("[calc(var(--min-width)_-_2_*_var(--col-gap))]")).toEqual("calc(var(--min-width) - 2 * var(--col-gap))");
    expect(h.bracket("[calc(1e-3px+2px)]")).toEqual("calc(1e - 3px + 2px)");
  });

  it("bracket curly", () => {
    expect(h.bracket("[foo][bar]")).toEqual(undefined);
    expect(h.bracket("[[]]")).toEqual("[]");
    expect(h.bracket("[]]")).toEqual(undefined);
    expect(h.bracket("[]][[]]]]")).toEqual(undefined);
    expect(h.bracket("[[][[[]]]]")).toEqual("[][[[]]]");
    expect(h.bracket('["]"]')).toEqual('"]"');
  });

  it("bracket underscore", () => {
    expect(h.bracket("[a_b]")).toEqual("a b");
    expect(h.bracket("[a\\_b]")).toEqual("a_b");
    expect(h.bracket("[_b_only]")).toEqual(" b only");
    expect(h.bracket("[\\_b]")).toEqual("_b");
    expect(h.bracket("[url(a_b)]")).toEqual("url(a_b)");
    expect(h.bracket("[url(a\\_b)]")).toEqual("url(a\\_b)");
    expect(h.bracket("[var(--A_B)]")).toEqual("var(--A_B)");
    expect(h.bracket("[var(--A\\_B)]")).toEqual("var(--A_B)");
    expect(h.bracket("[var(--theme_name,_red_blue)]")).toEqual("var(--theme_name, red blue)");
    expect(h.bracket("[var( --my_var)]")).toEqual("var( --my_var)");
    expect(h.bracket("[var(/**/--my_var)]")).toEqual("var(/**/--my_var)");
    expect(h.bracket("[var(_--my_var)]")).toEqual("var( --my_var)");
    expect(h.bracket("[var(\\_--my_var)]")).toEqual("var(_--my_var)");
    expect(h.bracket("[attr(data_label)]")).toEqual("attr(data_label)");
    expect(h.bracket("[attr( data_label)]")).toEqual("attr( data_label)");
    expect(h.bracket("[attr(_data_label)]")).toEqual("attr( data_label)");
    expect(h.bracket("[attr(data-size_em)]")).toEqual("attr(data-size em)");
    expect(h.bracket("[attr(data-src_url)]")).toEqual("attr(data-src url)");
    expect(h.bracket("[attr(data-size_%)]")).toEqual("attr(data-size %)");
    expect(h.bracket("[attr(data_label,_fallback_value)]")).toEqual("attr(data_label, fallback value)");
    expect(h.bracket("[env(safe_area_inset_top,_0px)]")).toEqual("env(safe_area_inset_top, 0px)");
    expect(h.bracket("[env(/**/ safe_area_inset_top,_0px)]")).toEqual("env(/**/ safe_area_inset_top, 0px)");
    expect(h.bracket("[env(_/**/_safe_area)]")).toEqual("env( /**/ safe_area)");
    expect(h.bracket("[--custom_name]")).toEqual("var(--custom_name)");
    expect(h.bracket('["var(--my_var)"]')).toEqual('"var(--my var)"');
    expect(h.bracket("[/* var(--my_var) */]")).toEqual("/* var(--my var) */");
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

    expect(h.numberWithUnit("12.34px")).toEqual("12.34px");
    expect(h.numberWithUnit("12.34%")).toEqual("12.34%");
    expect(h.numberWithUnit("12.34cqi")).toEqual("12.34cqi");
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

    expect(h.time("12.34ms")).toEqual("12.34ms");
    expect(h.time("12.34s")).toEqual("12.34s");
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

    expect(h.degree("12.34deg")).toEqual("12.34deg");
    expect(h.degree("12.34rad")).toEqual("12.34rad");
    expect(h.degree("12.34turn")).toEqual("12.34turn");
  });
});

describe("assembled handler `h` (chained)", () => {
  it("tries each handler in chain order, first non-null wins", () => {
    expect(h.bracket.rem("[10px]")).toBe("10px"); // bracket matches
    expect(h.bracket.rem("4")).toBe("1rem"); // falls through to rem
    expect(h.px.number("4")).toBe("4px");
    expect(h.bracket.rem("nope")).toBeUndefined();
  });
});
