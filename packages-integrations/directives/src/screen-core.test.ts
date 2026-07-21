import { expect, test } from "bun:test";
import { resolveScreenQuery } from "./screen-core";

test("resolveScreenQuery reads only the selected breakpoint for direct and lt queries", () => {
  let valueReads = 0;
  const breakpoint = Object.defineProperties(
    {},
    {
      sm: {
        enumerable: true,
        get() {
          valueReads++;
          return "640px";
        },
      },
      md: {
        enumerable: true,
        get() {
          valueReads++;
          return "768px";
        },
      },
      lg: {
        enumerable: true,
        get() {
          valueReads++;
          return "1024px";
        },
      },
    },
  ) as Record<string, string>;

  expect(resolveScreenQuery("md", { breakpoint })).toEqual("(min-width: 768px)");
  expect(resolveScreenQuery("lt-md", { breakpoint })).toEqual("(max-width: 767.9px)");
  expect(valueReads).toEqual(2);
});
