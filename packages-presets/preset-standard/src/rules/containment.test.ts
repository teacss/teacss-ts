import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("container-type / container-name (container-query definition)", () => {
  // container-type — `normal | size | inline-size` + globals; junk rejected.
  assertRule("container-type:normal", ".container-type\\:normal{container-type:normal;}");
  assertRule("container-type:size", ".container-type\\:size{container-type:size;}");
  assertRule("container-type:inline-size", ".container-type\\:inline-size{container-type:inline-size;}");
  assertRule("container-type:inherit", ".container-type\\:inherit{container-type:inherit;}");
  assertRule("container-type:foo", "");
  // container-name — `none` + a custom-ident (raw passthrough) + `[…]` / `$var` / globals.
  assertRule("container-name:none", ".container-name\\:none{container-name:none;}");
  assertRule("container-name:sidebar", ".container-name\\:sidebar{container-name:sidebar;}");
  assertRule("container-name:[a_b]", ".container-name\\:\\[a_b\\]{container-name:a b;}");
  assertRule("container-name:$x", ".container-name\\:\\$x{container-name:var(--x);}");
  assertRule("container-name:inherit", ".container-name\\:inherit{container-name:inherit;}");
});

describe("content-visibility (content-visibility / content-vis)", () => {
  // W3C `visible | auto | hidden` via the `content-vis:` abbrev only — the full
  // `content-visibility:` prefix is not provided, so it emits nothing for any value.
  assertRule("content-vis:visible", ".content-vis\\:visible{content-visibility:visible;}");
  assertRule("content-vis:auto", ".content-vis\\:auto{content-visibility:auto;}");
  assertRule("content-vis:hidden", ".content-vis\\:hidden{content-visibility:hidden;}");
  assertRule("content-vis:[auto]", ".content-vis\\:\\[auto\\]{content-visibility:auto;}");
  assertRule("content-vis:$x", ".content-vis\\:\\$x{content-visibility:var(--x);}");
  assertRule("content-vis:inherit", ".content-vis\\:inherit{content-visibility:inherit;}");
  // full `content-visibility:` prefix not provided → nothing (enum / bracket shown)
  assertRule("content-visibility:visible", "");
});

describe("contain", () => {
  assertRule("contain:inherit", ".contain\\:inherit{contain:inherit;}");
  assertRule("contain:initial", ".contain\\:initial{contain:initial;}");
  assertRule("contain:revert", ".contain\\:revert{contain:revert;}");
  assertRule("contain:revert-layer", ".contain\\:revert-layer{contain:revert-layer;}");
  assertRule("contain:unset", ".contain\\:unset{contain:unset;}");
  assertRule("contain:none", ".contain\\:none{contain:none;}");
  assertRule("contain:strict", ".contain\\:strict{contain:strict;}");
  assertRule("contain:content", ".contain\\:content{contain:content;}");
  assertRule("contain:size", ".contain\\:size{contain:size;}");
  assertRule("contain:inline-size", ".contain\\:inline-size{contain:inline-size;}");
  assertRule("contain:layout", ".contain\\:layout{contain:layout;}");
  assertRule("contain:style", ".contain\\:style{contain:style;}");
  assertRule("contain:paint", ".contain\\:paint{contain:paint;}");
  // arbitrary (multi-value) / css-var fallback
  assertRule("contain:[layout_paint]", ".contain\\:\\[layout_paint\\]{contain:layout paint;}");
  assertRule("contain:$x", ".contain\\:\\$x{contain:var(--x);}");
});
