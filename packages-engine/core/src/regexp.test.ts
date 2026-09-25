import { expect, it } from "bun:test";
import { createGenerator } from "./generator";
import { matchRegex } from "./regexp";

function customMatcher(flags = "", suffix = "") {
  const matcher = new RegExp(`^probe${suffix}$`, flags);
  const exec = function (this: RegExp, input: string) {
    expect(this === matcher).toEqual(true);
    return new RegExp(`^probe${suffix}$`).exec(input);
  };
  Object.defineProperty(exec, "call", {
    get() {
      throw new Error("exec.call must not be read");
    },
  });
  matcher.exec = exec;
  return matcher;
}

it("invokes a non-global custom exec without reading its call property", () => {
  const matcher = customMatcher();

  expect(matchRegex("probe", matcher)?.[0]).toEqual("probe");
  expect(matchRegex("missing", matcher)).toEqual(null);
});

it("invokes a global custom exec and clears its lastIndex", () => {
  const matcher = customMatcher("g");
  matcher.lastIndex = 4;

  expect(matchRegex("probe", matcher)?.[0]).toEqual("probe");
  expect(matcher.lastIndex).toEqual(0);
});

it("invokes a frozen sticky custom exec without attempting to reset lastIndex", () => {
  const matcher = customMatcher("y");
  matcher.lastIndex = 4;
  Object.freeze(matcher);

  expect(matchRegex("probe", matcher)?.[0]).toEqual("probe");
  expect(matcher.lastIndex).toEqual(4);
});

it("generates dynamic rules with a decorated exec callback", async () => {
  const generator = await createGenerator({ rules: [[customMatcher("", ":test"), () => ({ color: "red" })]] });

  expect((await generator.generate(["probe:test"], { minify: true, preflights: false })).css).toEqual(".probe\\:test{color:red;}");
});

it("propagates custom exec errors while clearing mutable lastIndex", () => {
  const failure = new Error("custom exec failed");
  const matcher = /^probe$/g;
  matcher.exec = function () {
    this.lastIndex = 8;
    throw failure;
  };
  Object.defineProperty(matcher.exec, "call", { value: undefined });

  expect(() => matchRegex("probe", matcher)).toThrow(failure);
  expect(matcher.lastIndex).toEqual(0);
});

it("preserves a custom result when exec freezes lastIndex during matching", () => {
  const matcher = /^probe$/g;
  const result = /^probe$/.exec("probe")!;
  matcher.lastIndex = 4;
  let initialIndex = -1;
  matcher.exec = function () {
    initialIndex = this.lastIndex;
    this.lastIndex = 8;
    Object.freeze(this);
    return result;
  };

  expect(matchRegex("probe", matcher) === result).toEqual(true);
  expect(initialIndex).toEqual(0);
  expect(matcher.lastIndex).toEqual(8);
});

it("does not mask a custom failure when exec freezes lastIndex before throwing", () => {
  const failure = new Error("frozen custom exec failed");
  const matcher = /^probe$/y;
  matcher.exec = function () {
    this.lastIndex = 8;
    Object.freeze(this);
    throw failure;
  };

  expect(() => matchRegex("probe", matcher)).toThrow(failure);
  expect(matcher.lastIndex).toEqual(8);
});
