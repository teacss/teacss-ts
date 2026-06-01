import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("logical sizing (is/bs)", () => {
  assertRule("is:4", ".is\\:4{inline-size:calc(var(--spacing) * 4);}");
  assertRule("bs:1c", ".bs\\:1c{block-size:var(--container-1c);}");
  assertRule("is:auto", ".is\\:auto{inline-size:auto;}");
  assertRule("min-is:4", ".min-is\\:4{min-inline-size:calc(var(--spacing) * 4);}");
  assertRule("max-bs:full", ".max-bs\\:full{max-block-size:100%;}");
});

describe("scrollbar", () => {
  assertRule("scrollbar-width:thin", ".scrollbar-width\\:thin{scrollbar-width:thin;}");
  assertRule("scrollbar-width:none", ".scrollbar-width\\:none{scrollbar-width:none;}");
  assertRule("scrollbar-gutter:stable", ".scrollbar-gutter\\:stable{scrollbar-gutter:stable;}");
  assertRule("scrollbar-gutter:both-edges", ".scrollbar-gutter\\:both-edges{scrollbar-gutter:stable both-edges;}");
  assertRule("scrollbar-color:red-09", ".scrollbar-color\\:red-09{scrollbar-color:var(--color-red-09);}");
});

describe("zoom", () => {
  assertRule("zoom:50", ".zoom\\:50{zoom:50%;}");
  assertRule("zoom:normal", ".zoom\\:normal{zoom:normal;}");
  assertRule("zoom:reset", ".zoom\\:reset{zoom:reset;}");
  assertRule("zoom:[1.5]", ".zoom\\:\\[1\\.5\\]{zoom:1.5;}");
});
