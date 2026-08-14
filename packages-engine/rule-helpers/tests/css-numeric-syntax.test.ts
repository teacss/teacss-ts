import { expect, it } from "bun:test";
import { inferNumericFunction } from "../src/css-numeric-syntax";

// `inferNumericFunction` decides the CSS numeric type a math function produces,
// which gates whether an arbitrary value is accepted at all. These pin the
// per-function arity and argument-type rules so the dispatch can be reshaped
// without silently widening or narrowing what CSS the presets accept.

const NO_IDENTS: ReadonlySet<string> = new Set();

function infer(value: string) {
  return inferNumericFunction(value, NO_IDENTS);
}

it("types trigonometric functions from a number or an angle", () => {
  expect(infer("sin(45deg)")).toEqual("number");
  expect(infer("sin(1)")).toEqual("number");
  expect(infer("cos(0.5turn)")).toEqual("number");
  expect(infer("tan(30deg)")).toEqual("number");
  expect(infer("sin(1px)")).toEqual(undefined);
  expect(infer("sin(1, 2)")).toEqual(undefined);
});

it("types inverse trigonometric functions as an angle from a plain number", () => {
  expect(infer("asin(0.5)")).toEqual("angle");
  expect(infer("acos(1)")).toEqual("angle");
  expect(infer("atan(1)")).toEqual("angle");
  expect(infer("asin(45deg)")).toEqual(undefined);
});

it("requires atan2 to take two arguments of one type", () => {
  expect(infer("atan2(1, 2)")).toEqual("angle");
  expect(infer("atan2(1px, 2px)")).toEqual("angle");
  expect(infer("atan2(1px, 2deg)")).toEqual(undefined);
  expect(infer("atan2(1)")).toEqual(undefined);
});

it("restricts pow, sqrt, exp, and log to plain numbers", () => {
  expect(infer("pow(2, 3)")).toEqual("number");
  expect(infer("sqrt(4)")).toEqual("number");
  expect(infer("exp(1)")).toEqual("number");
  expect(infer("log(8)")).toEqual("number");
  expect(infer("log(8, 2)")).toEqual("number");
  expect(infer("pow(2)")).toEqual(undefined);
  expect(infer("pow(2px, 3)")).toEqual(undefined);
  expect(infer("sqrt(4px)")).toEqual(undefined);
  expect(infer("log(8px)")).toEqual(undefined);
  expect(infer("log(8, 2, 3)")).toEqual(undefined);
});

it("keeps the argument type for abs and always reports a number for sign", () => {
  expect(infer("abs(-5px)")).toEqual("length");
  expect(infer("abs(-5)")).toEqual("number");
  expect(infer("sign(-5px)")).toEqual("number");
  expect(infer("abs(1, 2)")).toEqual(undefined);
  expect(infer("sign(1, 2)")).toEqual(undefined);
});

it("combines the two arguments of mod and rem", () => {
  expect(infer("mod(7, 3)")).toEqual("number");
  expect(infer("mod(7px, 3px)")).toEqual("length");
  expect(infer("rem(7, 3)")).toEqual("number");
  expect(infer("mod(7)")).toEqual(undefined);
});

it("combines every argument of min, max, and hypot", () => {
  expect(infer("min(1px, 2px)")).toEqual("length");
  expect(infer("max(1, 2)")).toEqual("number");
  expect(infer("hypot(3, 4)")).toEqual("number");
  expect(infer("hypot(3px, 4px)")).toEqual("length");
  expect(infer("hypot(3px, 4deg)")).toEqual(undefined);
});

it("accepts none for the clamp bounds but not for its central value", () => {
  expect(infer("clamp(1px, 2px, 3px)")).toEqual("length");
  expect(infer("clamp(none, 2px, 3px)")).toEqual("length");
  expect(infer("clamp(1px, none, 3px)")).toEqual(undefined);
  expect(infer("clamp(1px, 2px)")).toEqual(undefined);
});

it("accepts an optional rounding strategy for round", () => {
  expect(infer("round(1.5, 1)")).toEqual("number");
  expect(infer("round(up, 1.5, 1)")).toEqual("number");
  expect(infer("round(to-zero, 1.5, 1)")).toEqual("number");
  expect(infer("round(nearest, 1.5, 1)")).toEqual("number");
  expect(infer("round(1.5)")).toEqual("number");
  expect(infer("round(down, 1.5, 1, 2)")).toEqual(undefined);
});

it("treats calc as one expression rather than an argument list", () => {
  expect(infer("calc(1px + 2px)")).toEqual("length");
  expect(infer("calc(1 + 2)")).toEqual("number");
  expect(infer("calc(1px, 2px)")).toEqual(undefined);
});

it("reports progress as a number and accepts its no-clamp prefix", () => {
  expect(infer("progress(1px, 0px, 10px)")).toEqual("number");
  expect(infer("progress(no-clamp 1px, 0px, 10px)")).toEqual("number");
  expect(infer("progress(1px, 0deg, 10px)")).toEqual(undefined);
  expect(infer("progress(1px, 0px)")).toEqual(undefined);
});

it("accepts calc-mix with and without per-value weights", () => {
  expect(infer("calc-mix(1px, 2px)")).toEqual("length");
  expect(infer("calc-mix(1px 30%, 2px 70%)")).toEqual("length");
  expect(infer("calc-mix(1px 30%, 2px)")).toEqual("length");
  expect(infer("calc-mix(1px 150%, 2px)")).toEqual(undefined);
});

it("combines the output values of calc-interpolate", () => {
  expect(infer("calc-interpolate(50%, 0%: 1px, 100%: 10px)")).toEqual("length");
});

it("accepts an optional leading key for random", () => {
  expect(infer("random(1px, 10px)")).toEqual("length");
  expect(infer("random(auto, 1px, 10px)")).toEqual("length");
  expect(infer("random(--seed, 1px, 10px)")).toEqual("length");
  expect(infer("random(element-scoped, 1px, 10px)")).toEqual("length");
  expect(infer("random(--seed element-scoped, 1px, 10px)")).toEqual("length");
  expect(infer("random(fixed 0.5, 1px, 10px)")).toEqual("length");
  expect(infer("random(fixed 2, 1px, 10px)")).toEqual(undefined);
  expect(infer("random(1px)")).toEqual(undefined);
});

it("reports substitution functions as an unknown type", () => {
  expect(infer("var(--x)")).toEqual("unknown");
  expect(infer("env(safe-area-inset-top)")).toEqual("unknown");
  expect(infer("attr(data-w)")).toEqual("unknown");
  expect(infer("attr(data-w, 1px)")).toEqual("unknown");
});

it("types attr() from its declared unit or type", () => {
  expect(infer("attr(data-w px)")).toEqual("length");
  expect(infer("attr(data-w px, 1px)")).toEqual("length");
  expect(infer("attr(data-w type(<length>))")).toEqual("length");
});

it("requires the sibling counters to take no arguments", () => {
  expect(infer("sibling-count()")).toEqual("number");
  expect(infer("sibling-index()")).toEqual("number");
  expect(infer("sibling-count(1)")).toEqual(undefined);
});
