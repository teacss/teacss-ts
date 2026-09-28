import { describe } from "bun:test";
import { assertMatched, assertMerge, assertRule } from "./testers";

describe("0.6.1 removes retired declarations without aliases", () => {
  assertRule("p-a:4", "");
  assertRule("p-c:4", "");
  assertRule("m-a:auto", "");
  assertRule("m-c:4", "");
  assertRule("i-a:0", "");
  assertRule("i-c:0", "");
  assertRule("border-a:[1px_solid_red]", "");
  assertRule("border-c:[1px_solid_red]", "");
  assertRule("border-a-width:1", "");
  assertRule("border-c-width:1", "");
  assertRule("border-a-style:solid", "");
  assertRule("border-c-style:solid", "");
  assertRule("border-a-color:red", "");
  assertRule("border-c-color:red", "");
  assertRule("scroll-m-a:4", "");
  assertRule("scroll-m-c:4", "");
  assertRule("scroll-p-a:4", "");
  assertRule("scroll-p-c:4", "");
  assertRule("space-a:4", "");
  assertRule("space-c:4", "");
  assertRule("space-a-reverse:on", "");
  assertRule("space-c-reverse:on", "");
  assertRule("overflow-m:4", "");
  assertRule("overflow-m-a:4", "");
  assertRule("overflow-m-c:4", "");
  assertRule("overflow-m-inline:4", "");
  assertRule("overflow-clip-m-a:4", "");
  assertRule("overflow-clip-m-c:4", "");
  assertRule("border-repeat:repeat", "");
  assertMatched("{p-a:4;m-c:2}!@hover space-a-reverse:on@md border-a-width:1!@focus", []);

  // Unknown declarations retain generic same-prefix merging only.
  assertMerge(["p-a:2", "p-a:4"], "p-a:4");
  assertMerge(["p-a:2", "p-inline:4"], "p-a:2 p-inline:4");
  assertMerge(["p:4!", "p-a:2"], "p:4! p-a:2");
});
