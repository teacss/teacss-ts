import { expect, it } from "bun:test";
import { getStringComponent } from "@teacss/rule-helpers";

it("getComponents", () => {
  const fn1 = (s: string) => getStringComponent(s, "(", ")", ",");

  expect(fn1("comma,separated")).toEqual(["comma", "separated"]);
  expect(fn1("comma ,separated")).toEqual(["comma ", "separated"]);
  expect(fn1("comma, separated")).toEqual(["comma", " separated"]);
  expect(fn1("comma , separated ")).toEqual(["comma ", " separated "]);

  expect(fn1("first,")).toEqual(undefined);
  expect(fn1(",last")).toEqual(undefined);

  expect(fn1("comma,separated,")).toEqual(["comma", "separated,"]);
  expect(fn1("comma,separated,once")).toEqual(["comma", "separated,once"]);
  expect(fn1("comma(),separated(value)")).toEqual(["comma()", "separated(value)"]);
  expect(fn1("not(comma,separated)")).toEqual(["not(comma,separated)", ""]);
});
