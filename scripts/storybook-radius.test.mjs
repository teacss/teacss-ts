import { expect, test } from "bun:test";
import { radiusScale, radiusSteps } from "../.storybook/radius.ts";

test("the Radius switch writes each @radius step's nine values (teacss-rs spec v37.1 §2.2)", () => {
  const table = {
    none: Array(9).fill("0rem"),
    small: ["0.09375rem", "0.125rem", "0.1875rem", "0.25rem", "0.375rem", "0.5rem", "0.75rem", "1rem", "1.5rem"],
    medium: ["0.1875rem", "0.25rem", "0.375rem", "0.5rem", "0.75rem", "1rem", "1.5rem", "2rem", "3rem"],
    large: ["0.28125rem", "0.375rem", "0.5625rem", "0.75rem", "1.125rem", "1.5rem", "2.25rem", "3rem", "4.5rem"],
  };
  expect(Object.keys(radiusSteps)).toEqual(Object.keys(table));
  for (const [step, values] of Object.entries(table)) expect(radiusScale(step)).toEqual(values.map((value, index) => [`--radius-${index + 1}x`, value]));
});
