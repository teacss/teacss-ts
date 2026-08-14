import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("scrollbars", () => {
  assertRule("scrollbar-width:[wide]", "");
  assertRule("scrollbar-gutter:[both-edges]", "");
  assertRule("scrollbar-gutter:[stable_both-edges]", ".scrollbar-gutter\\:\\[stable_both-edges\\]{scrollbar-gutter:stable both-edges;}");
  assertMerge(["scrollbar-gutter:auto", "scrollbar-gutter:[stable_both-edges]"], "scrollbar-gutter:[stable_both-edges]");
  assertRule("scrollbar-thumb:blue-500", ".scrollbar-thumb\\:blue-500{--T-scrollbar-thumb:var(--color-blue-500);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);}");
  assertRule("scrollbar-thumb:inherit/50", "");
  // Slot prefixes reject CSS-wide values; scrollbar-color: carries them.
  assertRule("scrollbar-thumb:inherit", "");
  assertRule("scrollbar-track:initial", "");
  assertRule("scrollbar-color:inherit", ".scrollbar-color\\:inherit{scrollbar-color:inherit;}");
  assertMerge(["scrollbar-color:auto", "scrollbar-thumb:blue-500"], "scrollbar-thumb:blue-500");
  assertMerge(["scrollbar-thumb:blue-500", "scrollbar-color:auto"], "scrollbar-color:auto");
  assertMerge(["scrollbar-color:[red_blue]", "scrollbar-track:gray-150"], "scrollbar-track:gray-150");
  assertMerge(["scrollbar-track:gray-150", "scrollbar-color:[red_blue]"], "scrollbar-color:[red_blue]");
  assertMerge(["scrollbar-thumb:blue-500", "scrollbar-track:gray-150"], "scrollbar-thumb:blue-500 scrollbar-track:gray-150");
  assertMerge(["scrollbar-color:auto", "scrollbar-thumb:blue-500", "scrollbar-track:gray-150"], "scrollbar-thumb:blue-500 scrollbar-track:gray-150");
  assertMerge(["scrollbar-thumb:blue-500", "scrollbar-track:gray-150", "scrollbar-color:auto"], "scrollbar-color:auto");
});
