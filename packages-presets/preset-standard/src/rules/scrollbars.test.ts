import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("scrollbars", () => {
  assertRule("scrollbar-width:thin", ".scrollbar-width\\:thin{scrollbar-width:thin;}");
  assertRule("scrollbar-gutter:both-edges", "");
  assertRule("scrollbar-width:[wide]", "");
  assertRule("scrollbar-gutter:[both-edges]", "");
  assertRule("scrollbar-gutter:[stable_both-edges]", ".scrollbar-gutter\\:\\[stable_both-edges\\]{scrollbar-gutter:stable both-edges;}");
  assertMerge(["scrollbar-gutter:auto", "scrollbar-gutter:[stable_both-edges]"], "scrollbar-gutter:[stable_both-edges]");
  assertMerge(["scrollbar-width:thin", "scrollbar-width:[wide]"], "scrollbar-width:thin scrollbar-width:[wide]");
  assertRule("scrollbar-thumb:blue-500", ".scrollbar-thumb\\:blue-500{--T-scrollbar-thumb:var(--color-blue-500);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);}");
});
