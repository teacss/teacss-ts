import { describe } from "bun:test";
import { globalKeywords } from "@teacss/rule-helpers";
import { assertRule } from "../../tests/testers";
import { displayValues } from "../constants";

describe("box-decoration-break", () => {
  // neither the full CSS name `box-decoration-break:` nor the old `box:` shorthand
  // is a prefix — only `box-decoration:` is (see the v00.02 block). Both removed
  // forms emit nothing for any value.
  assertRule("box-decoration-break:slice", "");
  assertRule("box:slice", "");
});

describe("box-sizing", () => {
  // aliases
  assertRule("box-sizing:border", ".box-sizing\\:border{box-sizing:border-box;}");
  assertRule("box-sizing:content", ".box-sizing\\:content{box-sizing:content-box;}");
  // canonical W3C values (pass through)
  assertRule("box-sizing:border-box", ".box-sizing\\:border-box{box-sizing:border-box;}");
  assertRule("box-sizing:content-box", ".box-sizing\\:content-box{box-sizing:content-box;}");
  // global keyword
  assertRule("box-sizing:inherit", ".box-sizing\\:inherit{box-sizing:inherit;}");
  // invalid → no output
  assertRule("box-sizing:foo", "");
  // bare `border-box` / `content-box` set box-sizing directly (no prefix)
  assertRule("border-box", ".border-box{box-sizing:border-box;}");
  assertRule("content-box", ".content-box{box-sizing:content-box;}");
});

describe("display", () => {
  assertRule("display:flex", ".display\\:flex{display:flex;}");
  assertRule("display:inline-block", ".display\\:inline-block{display:inline-block;}");
  assertRule("display:grid", ".display\\:grid{display:grid;}");
  assertRule("display:contents", ".display\\:contents{display:contents;}");
  // `hidden` alias -> none
  assertRule("display:hidden", ".display\\:hidden{display:none;}");
  assertRule("display:none", ".display\\:none{display:none;}");
  // display-inside / ruby family (CSS Display L3)
  assertRule("display:flow", ".display\\:flow{display:flow;}");
  assertRule("display:ruby", ".display\\:ruby{display:ruby;}");
  assertRule("display:ruby-text", ".display\\:ruby-text{display:ruby-text;}");
  assertRule("display:ruby-base-container", ".display\\:ruby-base-container{display:ruby-base-container;}");
  // global keyword + two-value syntax + arbitrary fallback
  assertRule("display:inherit", ".display\\:inherit{display:inherit;}");
  assertRule("display:[inline_flow-root]", ".display\\:\\[inline_flow-root\\]{display:inline flow-root;}");
  assertRule("display:[grid]", ".display\\:\\[grid\\]{display:grid;}");
  // invalid → no output
  assertRule("display:foo", "");
  // `d:` shorthand removed — the prefix is gone, so any value emits nothing.
  assertRule("d:flex", "");
  // bare single-value mode — every non-global display value (`hidden`→none; `none` excluded)
  for (const v of displayValues.filter((x) => x !== "none" && !(globalKeywords as readonly string[]).includes(x))) {
    assertRule(v, `.${v}{display:${v === "hidden" ? "none" : v};}`);
  }
  // bare `none` is NOT a display utility (use `hidden`); `display:none` still works
  assertRule("none", "");
});

describe("visibility", () => {
  // full CSS name `visibility:` is NOT a prefix (collides with the `:visible`-style
  // tokens); the canonical prefix is `vis:`. The removed full name emits nothing.
  assertRule("visibility:visible", "");
  // `vis:` shorthand
  assertRule("vis:visible", ".vis\\:visible{visibility:visible;}");
  assertRule("vis:hidden", ".vis\\:hidden{visibility:hidden;}");
  assertRule("vis:collapse", ".vis\\:collapse{visibility:collapse;}");
  // `vis:` static enum carries the global keywords; there is no `[…]`/`$var` fallback.
  assertRule("vis:inherit", ".vis\\:inherit{visibility:inherit;}");
  assertRule("vis:$x", "");
});

describe("v00.02 layouts 规范名(留短/中间名)", () => {
  assertRule("box-decoration:slice", ".box-decoration\\:slice{box-decoration-break:slice;}");
  assertRule("vis:hidden", ".vis\\:hidden{visibility:hidden;}");
});
