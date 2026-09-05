import { expect, it } from "bun:test";
import { comparableWidth, compareParentAtRules } from "../src/generator";

it("allows only CSS whitespace around a comparable width", () => {
  expect(comparableWidth(" \t\n\r\f768px \t\n\r\f")).toEqual({ unit: "px", value: 768 });
  expect(comparableWidth("\u00a0768px")).toEqual(null);
  expect(comparableWidth("768px\u00a0")).toEqual(null);
  expect(comparableWidth("768px\u2003")).toEqual(null);
  expect(comparableWidth("768px\u2028")).toEqual(null);
  expect(comparableWidth("768px\u2029")).toEqual(null);
  expect(comparableWidth("768px\ufeff")).toEqual(null);
  expect(comparableWidth("768px\v")).toEqual(null);
});

it("does not strip non-CSS spaces before reading a media feature or its value", () => {
  const orders = new Map<string, number>();
  const valid = "@media (min-width: 100px)";
  expect(compareParentAtRules(orders, "@media (\u00a0min-width: 900px)", valid) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (min-width\u00a0: 900px)", valid) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (min-width:\u00a0900px)", valid) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (min-width: 900px\u00a0)", valid) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media\u00a0(min-width: 900px)", valid) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (max-width: 900px\u2028)", "@media (max-width: 1000px)") < 0).toEqual(true);
});

it("keeps CSS whitespace and min-before-max priority while skipping unreadable bounds", () => {
  const orders = new Map<string, number>();
  const narrow = "@media (min-width: 100px)";
  const wide = "@media (min-width: 1000px)";
  const mixed = "@MEDIA (MAX-WIDTH: 2000px) and (MIN-WIDTH: 900px)";
  expect(compareParentAtRules(orders, narrow, "@media\f(\tmin-width\r:\n900px\f)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, narrow, mixed) < 0).toEqual(true);
  expect(compareParentAtRules(orders, mixed, wide) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (min-width: 900px\u00a0) and (min-width: 9px)", narrow) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (max-width: 900px\u00a0) and (max-width: 1000px)", "@media (max-width: 950px)") < 0).toEqual(true);
});
