import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("line-height (line-height / line-h)", () => {
  // theme key → var; none → 1; normal → normal; bare number unitless; length/%/[…]/$var/global — both prefixes
  assertRule("line-height:tight", ".line-height\\:tight{line-height:var(--line-height-tight);}");
  assertRule("line-height:none", ".line-height\\:none{line-height:1;}");
  assertRule("line-height:normal", ".line-height\\:normal{line-height:normal;}");
  assertRule("line-height:1x", ".line-height\\:1x{line-height:var(--line-height-1x);}");
  assertRule("line-height:1.5", ".line-height\\:1\\.5{line-height:1.5;}");
  assertRule("line-height:24px", ".line-height\\:24px{line-height:24px;}");
  assertRule("line-height:50%", ".line-height\\:50\\%{line-height:50%;}");
  assertRule("line-height:[1.4]", ".line-height\\:\\[1\\.4\\]{line-height:1.4;}");
  assertRule("line-height:$x", ".line-height\\:\\$x{line-height:var(--x);}");
  assertRule("line-height:inherit", ".line-height\\:inherit{line-height:inherit;}");
  assertRule("line-h:tight", ".line-h\\:tight{line-height:var(--line-height-tight);}");
  assertRule("line-h:none", ".line-h\\:none{line-height:1;}");
  assertRule("line-h:normal", ".line-h\\:normal{line-height:normal;}");
  assertRule("line-h:1x", ".line-h\\:1x{line-height:var(--line-height-1x);}");
  assertRule("line-h:1.5", ".line-h\\:1\\.5{line-height:1.5;}");
  assertRule("line-h:24px", ".line-h\\:24px{line-height:24px;}");
  assertRule("line-h:50%", ".line-h\\:50\\%{line-height:50%;}");
  assertRule("line-h:[1.4]", ".line-h\\:\\[1\\.4\\]{line-height:1.4;}");
  assertRule("line-h:$x", ".line-h\\:\\$x{line-height:var(--x);}");
  assertRule("line-h:inherit", ".line-h\\:inherit{line-height:inherit;}");
});

describe("line-clamp", () => {
  // W3C `none | <integer>` (+ `[n]`/`$var` escape hatches); integer sets the -webkit-box clamp group, none resets it
  assertRule("line-clamp:3", ".line-clamp\\:3{-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:none", ".line-clamp\\:none{-webkit-line-clamp:unset;overflow:visible;display:block;-webkit-box-orient:horizontal;}");
  assertRule("line-clamp:[5]", ".line-clamp\\:\\[5\\]{-webkit-line-clamp:5;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:$x", ".line-clamp\\:\\$x{-webkit-line-clamp:var(--x);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
});

describe("list", () => {
  assertRule("list:inside", ".list\\:inside{list-style-position:inside;}");
  assertRule("list-type:disc", ".list-type\\:disc{list-style-type:disc;}");
  assertRule("list-type:zero", ".list-type\\:zero{list-style-type:decimal-leading-zero;}");
  assertRule("list-image:[url(x.png)]", ".list-image\\:\\[url\\(x\\.png\\)\\]{list-style-image:url(x.png);}");
});

describe("spacing / wrapping / misc", () => {
  assertRule("tracking:normal", ".tracking\\:normal{letter-spacing:var(--letter-spacing-normal);}");
  assertRule("tracking:widest", ".tracking\\:widest{letter-spacing:var(--letter-spacing-widest);}");
  assertRule("word-spacing:1x", ".word-spacing\\:1x{word-spacing:var(--word-spacing-1x);}");
  assertRule("word-break:all", ".word-break\\:all{word-break:break-all;}");
  assertRule("white-space:nowrap", ".white-space\\:nowrap{white-space:nowrap;}");
  assertRule("align:middle", ".align\\:middle{vertical-align:middle;}");
  assertRule("writing-mode:vertical-rl", ".writing-mode\\:vertical-rl{writing-mode:vertical-rl;}");
  assertRule("hyphens:auto", ".hyphens\\:auto{hyphens:auto;}");
  assertRule("content-visibility:auto", ".content-visibility\\:auto{content-visibility:auto;}");
  assertRule("text-indent:4", ".text-indent\\:4{text-indent:1rem;}");
  assertRule("tab:4", ".tab\\:4{tab-size:4;}");
  // CSS content property (arbitrary value) — `content:` no longer collides with align-content
  assertRule("content:[attr(data-x)]", ".content\\:\\[attr\\(data-x\\)\\]{content:attr(data-x);}");
  // overflow-wrap + font-feature-settings
  assertRule("wrap:normal", ".wrap\\:normal{overflow-wrap:normal;}");
  assertRule("wrap:break", ".wrap\\:break{overflow-wrap:break-word;}");
  assertRule("wrap:anywhere", ".wrap\\:anywhere{overflow-wrap:anywhere;}");
  assertRule("font-feature:[liga]", ".font-feature\\:\\[liga\\]{font-feature-settings:liga;}");
});

describe("W3C: global keywords + values", () => {
  assertRule("white-space:inherit", ".white-space\\:inherit{white-space:inherit;}");
  assertRule("hyphens:inherit", ".hyphens\\:inherit{hyphens:inherit;}");
  assertRule("vertical-align:inherit", ".vertical-align\\:inherit{vertical-align:inherit;}");
  assertRule("align:inherit", ".align\\:inherit{vertical-align:inherit;}");
  assertRule("writing-mode:inherit", ".writing-mode\\:inherit{writing-mode:inherit;}");
  assertRule("list:inherit", ".list\\:inherit{list-style-position:inherit;}");
  assertRule("list-type:inherit", ".list-type\\:inherit{list-style-type:inherit;}");
});
