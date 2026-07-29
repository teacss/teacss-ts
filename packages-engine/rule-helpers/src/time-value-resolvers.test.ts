import { describe, expect, it } from "bun:test";
import { resolveNonnegativeTime, resolveTime } from "./time-value-resolvers";

describe("TeaCSS time value resolvers", () => {
  it("resolves direct and arbitrary time values", () => {
    expect(resolveTime("150")).toEqual("150ms");
    expect(resolveTime("[1s,_200ms]")).toEqual("1s, 200ms");
    expect(resolveTime("[1s/*,*/,_200ms]")).toEqual("1s/*,*/, 200ms");
  });

  it("rejects definite negative durations while allowing configured keywords", () => {
    expect(resolveNonnegativeTime("-1s")).toEqual(undefined);
    expect(resolveNonnegativeTime("[1s,_auto]", ["auto"])).toEqual("1s, auto");
    expect(resolveNonnegativeTime("[1/*x*/s]")).toEqual(undefined);
    expect(resolveTime("[-/*x*/1s]")).toEqual(undefined);
  });
});
