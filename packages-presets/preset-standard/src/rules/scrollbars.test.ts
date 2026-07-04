import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("scrollbars", () => {
  assertRule("scrollbar-width:thin", ".scrollbar-width\\:thin{scrollbar-width:thin;}");
  assertRule("scrollbar-gutter:both-edges", ".scrollbar-gutter\\:both-edges{scrollbar-gutter:stable both-edges;}");
  assertRule("scrollbar-thumb:blue-500", ".scrollbar-thumb\\:blue-500{--T-scrollbar-thumb:var(--color-blue-500);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);}");
});
