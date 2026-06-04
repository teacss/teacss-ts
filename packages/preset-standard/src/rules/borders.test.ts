import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("border width", () => {
  assertRule("border", ".border{border-width:1px;}");
  assertRule("b", ".b{border-width:1px;}");
  assertRule("border-x", ".border-x{border-inline-width:1px;}");
  assertRule("border-t", ".border-t{border-top-width:1px;}");
  assertRule("border:2", ".border\\:2{border-width:2px;}");
  assertRule("border-t:2", ".border-t\\:2{border-top-width:2px;}");
  assertRule("border:[3px]", ".border\\:\\[3px\\]{border-width:3px;}");
});

describe("border color", () => {
  assertRule("border-color:red-09", ".border-color\\:red-09{border-color:var(--color-red-09);}");
  assertRule("border-t-color:blue-09", ".border-t-color\\:blue-09{border-top-color:var(--color-blue-09);}");
  assertRule("border-color:[#abc]", ".border-color\\:\\[\\#abc\\]{border-color:#abc;}");
});

describe("border style", () => {
  assertRule("border-style:solid", ".border-style\\:solid{border-style:solid;}");
  assertRule("border-style:dashed", ".border-style\\:dashed{border-style:dashed;}");
});

describe("radius (rounded / rd)", () => {
  assertRule("rounded", ".rounded{border-radius:0.25rem;}");
  assertRule("rd", ".rd{border-radius:0.25rem;}");
  assertRule("rounded:3x", ".rounded\\:3x{border-radius:var(--radius-3x);}");
  assertRule("rounded:full", ".rounded\\:full{border-radius:calc(infinity * 1px);}");
  assertRule("rounded:none", ".rounded\\:none{border-radius:0px;}");
  assertRule("rounded-t:2x", ".rounded-t\\:2x{border-top-left-radius:var(--radius-2x);border-top-right-radius:var(--radius-2x);}");
  assertRule("rounded-tl:1x", ".rounded-tl\\:1x{border-top-left-radius:var(--radius-1x);}");
  assertRule("rounded:[10px]", ".rounded\\:\\[10px\\]{border-radius:10px;}");
});

describe("outline", () => {
  assertRule("outline:2", ".outline\\:2{outline-width:2px;}");
  assertRule("outline-width:2", ".outline-width\\:2{outline-width:2px;}");
  assertRule("outline-offset:2", ".outline-offset\\:2{outline-offset:2px;}");
  assertRule("outline-color:red-09", ".outline-color\\:red-09{outline-color:var(--color-red-09);}");
  assertRule("outline-style:dashed", ".outline-style\\:dashed{outline-style:dashed;}");
});

describe("divide", () => {
  // bare divide-x / divide-y → 1px between children
  assertRule("divide-x", ":where(.divide-x>:not(:last-child)){border-left-width:1px;border-right-width:1px;}");
  assertRule("divide-y", ":where(.divide-y>:not(:last-child)){border-top-width:1px;border-bottom-width:1px;}");
  assertRule("divide-x:2", ":where(.divide-x\\:2>:not(:last-child)){border-left-width:2px;border-right-width:2px;}");
  assertRule("divide-y:1", ":where(.divide-y\\:1>:not(:last-child)){border-top-width:1px;border-bottom-width:1px;}");
  assertRule("divide-y:0", ":where(.divide-y\\:0>:not(:last-child)){border-top-width:0px;border-bottom-width:0px;}");
  assertRule("divide-color:red-09", ":where(.divide-color\\:red-09>:not(:last-child)){border-color:var(--color-red-09);}");
  assertRule("divide-style:dashed", ":where(.divide-style\\:dashed>:not(:last-child)){border-style:dashed;}");
});

describe("W3C: global keywords", () => {
  assertRule("border-style:inherit", ".border-style\\:inherit{border-style:inherit;}");
  assertRule("outline-style:inherit", ".outline-style\\:inherit{outline-style:inherit;}");
});
