import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("line-height (line-height / line-h)", () => {
  // theme key → var; none → 1; normal → normal; bare number unitless; length/%/[…]/$var/global — both prefixes
  assertRule("line-height:none", ".line-height\\:none{line-height:1;}");
  assertRule("line-height:normal", ".line-height\\:normal{line-height:normal;}");
  assertRule("line-height:1x", ".line-height\\:1x{line-height:var(--line-height-1x);}");
  assertRule("line-height:1.5", ".line-height\\:1\\.5{line-height:1.5;}");
  assertRule("line-height:24px", ".line-height\\:24px{line-height:24px;}");
  assertRule("line-height:50%", ".line-height\\:50\\%{line-height:50%;}");
  assertRule("line-height:[1.4]", ".line-height\\:\\[1\\.4\\]{line-height:1.4;}");
  assertRule("line-height:$x", ".line-height\\:\\$x{line-height:var(--x);}");
  assertRule("line-height:inherit", ".line-height\\:inherit{line-height:inherit;}");
  assertRule("line-h:none", ""); // `line-h:` abbrev removed → emits nothing for any value
});

describe("line-clamp (line-clamp / line-c)", () => {
  // W3C `none | <integer>` (+ `[n]`/`$var` escape hatches); integer sets the -webkit-box clamp group, none resets it
  assertRule("line-clamp:3", ".line-clamp\\:3{-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:none", ".line-clamp\\:none{-webkit-line-clamp:unset;overflow:visible;display:block;-webkit-box-orient:horizontal;}");
  // `line-c:` abbrev removed → emits nothing
  assertRule("line-c:3", "");
  assertRule("line-clamp:[5]", ".line-clamp\\:\\[5\\]{-webkit-line-clamp:5;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:$x", ".line-clamp\\:\\$x{-webkit-line-clamp:var(--x);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
});

describe("letter-spacing (letter-spacing / lsp)", () => {
  // `normal` → CSS keyword; theme key (`1x`…) → var; W3C `normal | <length>` + globals; bare number → spacing-scale length
  assertRule("letter-spacing:normal", ".letter-spacing\\:normal{letter-spacing:normal;}");
  assertRule("letter-spacing:1x", ".letter-spacing\\:1x{letter-spacing:var(--letter-spacing-1x);}");
  assertRule("letter-spacing:9x", ".letter-spacing\\:9x{letter-spacing:var(--letter-spacing-9x);}");
  // the named scale (packed/widest/…) was removed → no longer matches.
  assertRule("letter-spacing:widest", "");
  assertRule("letter-spacing:0.1em", ".letter-spacing\\:0\\.1em{letter-spacing:0.1em;}");
  assertRule("letter-spacing:2px", ".letter-spacing\\:2px{letter-spacing:2px;}");
  assertRule("letter-spacing:-0.05em", ".letter-spacing\\:-0\\.05em{letter-spacing:-0.05em;}");
  assertRule("letter-spacing:1", ".letter-spacing\\:1{letter-spacing:calc(var(--spacing) * 1);}");
  assertRule("letter-spacing:[0.1em]", ".letter-spacing\\:\\[0\\.1em\\]{letter-spacing:0.1em;}");
  assertRule("letter-spacing:$x", ".letter-spacing\\:\\$x{letter-spacing:var(--x);}");
  assertRule("letter-spacing:inherit", ".letter-spacing\\:inherit{letter-spacing:inherit;}");
  // `lsp:` abbrev removed → emits nothing for any value (keyword / theme-key shown)
  assertRule("lsp:normal", "");
  // `tracking:` is not an abbrev.
  assertRule("tracking:normal", "");
});

describe("word-spacing (word-spacing / wsp)", () => {
  // W3C `normal | <length> | <percentage>` + globals; theme key → var; bare number → spacing-scale length
  assertRule("word-spacing:normal", ".word-spacing\\:normal{word-spacing:normal;}");
  assertRule("word-spacing:1x", ".word-spacing\\:1x{word-spacing:var(--word-spacing-1x);}");
  // `wsp:` abbrev removed → emits nothing
  assertRule("wsp:normal", "");
  assertRule("word-spacing:9x", ".word-spacing\\:9x{word-spacing:var(--word-spacing-9x);}");
  assertRule("word-spacing:0.1em", ".word-spacing\\:0\\.1em{word-spacing:0.1em;}");
  assertRule("word-spacing:2px", ".word-spacing\\:2px{word-spacing:2px;}");
  assertRule("word-spacing:-0.05em", ".word-spacing\\:-0\\.05em{word-spacing:-0.05em;}");
  assertRule("word-spacing:50%", ".word-spacing\\:50\\%{word-spacing:50%;}");
  assertRule("word-spacing:1", ".word-spacing\\:1{word-spacing:calc(var(--spacing) * 1);}");
  assertRule("word-spacing:[0.1em]", ".word-spacing\\:\\[0\\.1em\\]{word-spacing:0.1em;}");
  assertRule("word-spacing:$x", ".word-spacing\\:\\$x{word-spacing:var(--x);}");
  assertRule("word-spacing:inherit", ".word-spacing\\:inherit{word-spacing:inherit;}");
});

describe("word-break (full keywords + all/keep abbrevs)", () => {
  // W3C `normal | break-all | keep-all | auto-phrase` + legacy `break-word`; `all`→break-all, `keep`→keep-all
  assertRule("word-break:normal", ".word-break\\:normal{word-break:normal;}");
  assertRule("word-break:break-all", ".word-break\\:break-all{word-break:break-all;}");
  assertRule("word-break:all", ".word-break\\:all{word-break:break-all;}");
  assertRule("word-break:keep-all", ".word-break\\:keep-all{word-break:keep-all;}");
  assertRule("word-break:keep", ".word-break\\:keep{word-break:keep-all;}");
  assertRule("word-break:break-word", ".word-break\\:break-word{word-break:break-word;}"); // W3C legacy
  assertRule("word-break:auto-phrase", ".word-break\\:auto-phrase{word-break:auto-phrase;}");
  // arbitrary / $var / globals via dynamic fallback
  assertRule("word-break:[break-all]", ".word-break\\:\\[break-all\\]{word-break:break-all;}");
  assertRule("word-break:$x", ".word-break\\:\\$x{word-break:var(--x);}");
  assertRule("word-break:inherit", ".word-break\\:inherit{word-break:inherit;}");
});

describe("white-space (full name only — no abbrev)", () => {
  // W3C `normal | pre | nowrap | pre-wrap | pre-line | break-spaces` + arbitrary/$var/global
  assertRule("white-space:normal", ".white-space\\:normal{white-space:normal;}");
  assertRule("white-space:pre", ".white-space\\:pre{white-space:pre;}");
  assertRule("white-space:nowrap", ".white-space\\:nowrap{white-space:nowrap;}");
  assertRule("white-space:pre-wrap", ".white-space\\:pre-wrap{white-space:pre-wrap;}");
  assertRule("white-space:pre-line", ".white-space\\:pre-line{white-space:pre-line;}");
  assertRule("white-space:break-spaces", ".white-space\\:break-spaces{white-space:break-spaces;}");
  assertRule("white-space:[pre]", ".white-space\\:\\[pre\\]{white-space:pre;}");
  assertRule("white-space:$x", ".white-space\\:\\$x{white-space:var(--x);}");
  assertRule("white-space:inherit", ".white-space\\:inherit{white-space:inherit;}");
});

describe("vertical-align (vertical-align / align)", () => {
  // every W3C keyword × full prefix
  assertRule("vertical-align:baseline", ".vertical-align\\:baseline{vertical-align:baseline;}");
  assertRule("vertical-align:sub", ".vertical-align\\:sub{vertical-align:sub;}");
  assertRule("vertical-align:super", ".vertical-align\\:super{vertical-align:super;}");
  assertRule("vertical-align:text-top", ".vertical-align\\:text-top{vertical-align:text-top;}");
  assertRule("vertical-align:text-bottom", ".vertical-align\\:text-bottom{vertical-align:text-bottom;}");
  assertRule("vertical-align:middle", ".vertical-align\\:middle{vertical-align:middle;}");
  assertRule("vertical-align:top", ".vertical-align\\:top{vertical-align:top;}");
  assertRule("vertical-align:bottom", ".vertical-align\\:bottom{vertical-align:bottom;}");
  // `align:` abbrev removed → emits nothing for any value (keyword / bracket shown)
  assertRule("align:middle", "");
  // <length>/<percentage>/arbitrary/$var/global via the full prefix
  assertRule("vertical-align:10px", ".vertical-align\\:10px{vertical-align:10px;}");
  assertRule("vertical-align:-0.2em", ".vertical-align\\:-0\\.2em{vertical-align:-0.2em;}");
  assertRule("vertical-align:50%", ".vertical-align\\:50\\%{vertical-align:50%;}");
  assertRule("vertical-align:[middle]", ".vertical-align\\:\\[middle\\]{vertical-align:middle;}");
  assertRule("vertical-align:$x", ".vertical-align\\:\\$x{vertical-align:var(--x);}");
  assertRule("vertical-align:inherit", ".vertical-align\\:inherit{vertical-align:inherit;}");
});

describe("writing-mode (full name only — no abbrev)", () => {
  // W3C `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`; `normal`→horizontal-tb alias
  assertRule("writing-mode:horizontal-tb", ".writing-mode\\:horizontal-tb{writing-mode:horizontal-tb;}");
  assertRule("writing-mode:vertical-rl", ".writing-mode\\:vertical-rl{writing-mode:vertical-rl;}");
  assertRule("writing-mode:vertical-lr", ".writing-mode\\:vertical-lr{writing-mode:vertical-lr;}");
  assertRule("writing-mode:sideways-rl", ".writing-mode\\:sideways-rl{writing-mode:sideways-rl;}");
  assertRule("writing-mode:sideways-lr", ".writing-mode\\:sideways-lr{writing-mode:sideways-lr;}");
  assertRule("writing-mode:normal", ".writing-mode\\:normal{writing-mode:horizontal-tb;}"); // alias
  // arbitrary / $var / global
  assertRule("writing-mode:[vertical-rl]", ".writing-mode\\:\\[vertical-rl\\]{writing-mode:vertical-rl;}");
  assertRule("writing-mode:$x", ".writing-mode\\:\\$x{writing-mode:var(--x);}");
  assertRule("writing-mode:inherit", ".writing-mode\\:inherit{writing-mode:inherit;}");
});

describe("hyphens (full name only — no abbrev)", () => {
  // W3C `none | manual | auto` + arbitrary/$var/global
  assertRule("hyphens:none", ".hyphens\\:none{hyphens:none;}");
  assertRule("hyphens:manual", ".hyphens\\:manual{hyphens:manual;}");
  assertRule("hyphens:auto", ".hyphens\\:auto{hyphens:auto;}");
  assertRule("hyphens:[manual]", ".hyphens\\:\\[manual\\]{hyphens:manual;}");
  assertRule("hyphens:$x", ".hyphens\\:\\$x{hyphens:var(--x);}");
  assertRule("hyphens:inherit", ".hyphens\\:inherit{hyphens:inherit;}");
});

describe("tab-size (tab-size / tab)", () => {
  // W3C `<number> | <length>`; bare number → unitless integer, length passthrough; both prefixes + [...]/$var/global
  assertRule("tab-size:4", ".tab-size\\:4{tab-size:4;}");
  assertRule("tab-size:0", ".tab-size\\:0{tab-size:0;}");
  assertRule("tab-size:4px", ".tab-size\\:4px{tab-size:4px;}");
  assertRule("tab-size:2em", ".tab-size\\:2em{tab-size:2em;}");
  // `tab:` abbrev removed → emits nothing for any value (number / bracket shown)
  assertRule("tab:4", "");
  assertRule("tab-size:inherit", ".tab-size\\:inherit{tab-size:inherit;}");
});

describe("overflow-wrap (full name only — no abbrev)", () => {
  // W3C `normal | break-word | anywhere`; `break`→break-word value abbrev; arbitrary/$var/global
  assertRule("overflow-wrap:normal", ".overflow-wrap\\:normal{overflow-wrap:normal;}");
  assertRule("overflow-wrap:break-word", ".overflow-wrap\\:break-word{overflow-wrap:break-word;}");
  assertRule("overflow-wrap:break", ".overflow-wrap\\:break{overflow-wrap:break-word;}"); // `break` value abbrev → break-word
  assertRule("overflow-wrap:anywhere", ".overflow-wrap\\:anywhere{overflow-wrap:anywhere;}");
  assertRule("overflow-wrap:[anywhere]", ".overflow-wrap\\:\\[anywhere\\]{overflow-wrap:anywhere;}");
  assertRule("overflow-wrap:$x", ".overflow-wrap\\:\\$x{overflow-wrap:var(--x);}");
  assertRule("overflow-wrap:inherit", ".overflow-wrap\\:inherit{overflow-wrap:inherit;}");
  // abbrev removed
  assertRule("wrap:normal", "");
});


describe("direction", () => {
  assertRule("direction:ltr", ".direction\\:ltr{direction:ltr;}");
  assertRule("direction:rtl", ".direction\\:rtl{direction:rtl;}");
  assertRule("direction:inherit", ".direction\\:inherit{direction:inherit;}");
  assertRule("direction:foo", "");
});
