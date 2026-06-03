import { describe } from "bun:test";
import { assertRule } from "../testers";

const BASE = "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;";

describe("mask linear/radial/conic gradients", () => {
  assertRule("mask-linear:45", `.mask-linear\\:45{${BASE}--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:calc(1deg * 45);}`);
  assertRule(
    "mask-linear-from:black",
    `.mask-linear-from\\:black{${BASE}--T-mask-linear-stops:var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position);--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-from-color:black;}`,
  );
  assertRule(
    "mask-conic-from:red-09",
    `.mask-conic-from\\:red-09{${BASE}--T-mask-conic-stops:from var(--T-mask-conic-position), var(--T-mask-conic-from-color) var(--T-mask-conic-from-position), var(--T-mask-conic-to-color) var(--T-mask-conic-to-position);--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-from-color:var(--color-red-09);}`,
  );
  assertRule("mask-radial:at-center", `.mask-radial\\:at-center{${BASE}--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-position:center;}`);
});

describe("mask edge gradients", () => {
  assertRule(
    "mask-t-from:50%",
    `.mask-t-from\\:50\\%{${BASE}--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-from-position:50%;}`,
  );
});
