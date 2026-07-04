import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("motions", () => {
  assertRule("offset-path:none", ".offset-path\\:none{offset-path:none;}");
  assertRule("offset-distance:2", ".offset-distance\\:2{offset-distance:0.5rem;}");
  assertRule("offset-rotate:auto", ".offset-rotate\\:auto{offset-rotate:auto;}");
});
