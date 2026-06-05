import { describe } from "bun:test";
import { assertRule } from "../testers";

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

describe("line-clamp (line-clamp / line-c)", () => {
  // W3C `none | <integer>` (+ `[n]`/`$var` escape hatches); integer sets the -webkit-box clamp group, none resets it
  assertRule("line-clamp:3", ".line-clamp\\:3{-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:none", ".line-clamp\\:none{-webkit-line-clamp:unset;overflow:visible;display:block;-webkit-box-orient:horizontal;}");
  // `line-c:` abbrev
  assertRule("line-c:3", ".line-c\\:3{-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-c:none", ".line-c\\:none{-webkit-line-clamp:unset;overflow:visible;display:block;-webkit-box-orient:horizontal;}");
  assertRule("line-clamp:[5]", ".line-clamp\\:\\[5\\]{-webkit-line-clamp:5;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:$x", ".line-clamp\\:\\$x{-webkit-line-clamp:var(--x);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
});

describe("list-style-position (list-style-position / list-style)", () => {
  // W3C `inside | outside`; full prefix + shared `list-style:` abbrev (static keyword dispatch)
  assertRule("list-style-position:inside", ".list-style-position\\:inside{list-style-position:inside;}");
  assertRule("list-style-position:outside", ".list-style-position\\:outside{list-style-position:outside;}");
  assertRule("list-style:inside", ".list-style\\:inside{list-style-position:inside;}");
  assertRule("list-style:outside", ".list-style\\:outside{list-style-position:outside;}");
  // full prefix takes arbitrary/$var/global
  assertRule("list-style-position:[inside]", ".list-style-position\\:\\[inside\\]{list-style-position:inside;}");
  assertRule("list-style-position:$x", ".list-style-position\\:\\$x{list-style-position:var(--x);}");
  assertRule("list-style-position:inherit", ".list-style-position\\:inherit{list-style-position:inherit;}");
});

describe("list-style-type (list-style-type / list-style)", () => {
  // every counter-style keyword × full prefix
  assertRule("list-style-type:none", ".list-style-type\\:none{list-style-type:none;}");
  assertRule("list-style-type:disc", ".list-style-type\\:disc{list-style-type:disc;}");
  assertRule("list-style-type:circle", ".list-style-type\\:circle{list-style-type:circle;}");
  assertRule("list-style-type:square", ".list-style-type\\:square{list-style-type:square;}");
  assertRule("list-style-type:decimal", ".list-style-type\\:decimal{list-style-type:decimal;}");
  assertRule("list-style-type:decimal-leading-zero", ".list-style-type\\:decimal-leading-zero{list-style-type:decimal-leading-zero;}");
  assertRule("list-style-type:lower-roman", ".list-style-type\\:lower-roman{list-style-type:lower-roman;}");
  assertRule("list-style-type:upper-roman", ".list-style-type\\:upper-roman{list-style-type:upper-roman;}");
  assertRule("list-style-type:lower-greek", ".list-style-type\\:lower-greek{list-style-type:lower-greek;}");
  assertRule("list-style-type:upper-greek", ".list-style-type\\:upper-greek{list-style-type:upper-greek;}");
  assertRule("list-style-type:lower-latin", ".list-style-type\\:lower-latin{list-style-type:lower-latin;}");
  assertRule("list-style-type:upper-latin", ".list-style-type\\:upper-latin{list-style-type:upper-latin;}");
  assertRule("list-style-type:lower-alpha", ".list-style-type\\:lower-alpha{list-style-type:lower-alpha;}");
  assertRule("list-style-type:upper-alpha", ".list-style-type\\:upper-alpha{list-style-type:upper-alpha;}");
  assertRule("list-style-type:armenian", ".list-style-type\\:armenian{list-style-type:armenian;}");
  assertRule("list-style-type:georgian", ".list-style-type\\:georgian{list-style-type:georgian;}");
  // shared `list-style:` abbrev dispatches counter-styles / none / zero-alias to list-style-type
  assertRule("list-style:disc", ".list-style\\:disc{list-style-type:disc;}");
  assertRule("list-style:none", ".list-style\\:none{list-style-type:none;}");
  assertRule("list-style:zero", ".list-style\\:zero{list-style-type:decimal-leading-zero;}");
  assertRule("list-style-type:zero", ".list-style-type\\:zero{list-style-type:decimal-leading-zero;}");
  // full prefix takes arbitrary/$var/global
  assertRule("list-style-type:[katakana]", ".list-style-type\\:\\[katakana\\]{list-style-type:katakana;}");
  assertRule("list-style-type:$x", ".list-style-type\\:\\$x{list-style-type:var(--x);}");
  assertRule("list-style-type:inherit", ".list-style-type\\:inherit{list-style-type:inherit;}");
});

describe("list-style-image (list-style-image / list-image)", () => {
  // W3C `<image> | none` × both prefixes + $var/global (NOT part of the shared `list-style:` overload)
  assertRule("list-style-image:none", ".list-style-image\\:none{list-style-image:none;}");
  assertRule("list-image:none", ".list-image\\:none{list-style-image:none;}");
  assertRule("list-style-image:[url(x.png)]", ".list-style-image\\:\\[url\\(x\\.png\\)\\]{list-style-image:url(x.png);}");
  assertRule("list-image:[url(x.png)]", ".list-image\\:\\[url\\(x\\.png\\)\\]{list-style-image:url(x.png);}");
  assertRule("list-image:$x", ".list-image\\:\\$x{list-style-image:var(--x);}");
  assertRule("list-style-image:inherit", ".list-style-image\\:inherit{list-style-image:inherit;}");
});

describe("list-style: abbrev only dispatches unambiguous keywords (overloaded position/type)", () => {
  // ambiguous (position? type? image?) → nothing; use the full list-style-position: / -type: / -image: prefixes
  assertRule("list-style:[square]", "");
  assertRule("list-style:$x", "");
  assertRule("list-style:inherit", "");
  assertRule("list-style:initial", "");
  assertRule("list-style:unset", "");
  assertRule("list-style:revert", "");
});

describe("letter-spacing (letter-spacing / lsp)", () => {
  // `normal` → CSS keyword; theme key (`1x`…) → var; W3C `normal | <length>` + globals; bare number → spacing-scale length
  assertRule("letter-spacing:normal", ".letter-spacing\\:normal{letter-spacing:normal;}");
  assertRule("letter-spacing:1x", ".letter-spacing\\:1x{letter-spacing:var(--letter-spacing-1x);}");
  assertRule("letter-spacing:9x", ".letter-spacing\\:9x{letter-spacing:var(--letter-spacing-9x);}");
  // the named scale (packed/widest/…) was removed → no longer matches.
  assertRule("letter-spacing:widest", "");
  assertRule("letter-spacing:packed", "");
  assertRule("letter-spacing:0.1em", ".letter-spacing\\:0\\.1em{letter-spacing:0.1em;}");
  assertRule("letter-spacing:2px", ".letter-spacing\\:2px{letter-spacing:2px;}");
  assertRule("letter-spacing:-0.05em", ".letter-spacing\\:-0\\.05em{letter-spacing:-0.05em;}");
  assertRule("letter-spacing:1", ".letter-spacing\\:1{letter-spacing:calc(var(--spacing) * 1);}");
  assertRule("letter-spacing:[0.1em]", ".letter-spacing\\:\\[0\\.1em\\]{letter-spacing:0.1em;}");
  assertRule("letter-spacing:$x", ".letter-spacing\\:\\$x{letter-spacing:var(--x);}");
  assertRule("letter-spacing:inherit", ".letter-spacing\\:inherit{letter-spacing:inherit;}");
  // `lsp:` abbrev
  assertRule("lsp:normal", ".lsp\\:normal{letter-spacing:normal;}");
  assertRule("lsp:1x", ".lsp\\:1x{letter-spacing:var(--letter-spacing-1x);}");
  assertRule("lsp:[2px]", ".lsp\\:\\[2px\\]{letter-spacing:2px;}");
  // `tracking:` is not an abbrev.
  assertRule("tracking:normal", "");
});

describe("word-spacing (word-spacing / wsp)", () => {
  // W3C `normal | <length> | <percentage>` + globals; theme key → var; bare number → spacing-scale length
  assertRule("word-spacing:normal", ".word-spacing\\:normal{word-spacing:normal;}");
  assertRule("word-spacing:1x", ".word-spacing\\:1x{word-spacing:var(--word-spacing-1x);}");
  // `wsp:` abbrev
  assertRule("wsp:normal", ".wsp\\:normal{word-spacing:normal;}");
  assertRule("wsp:[2px]", ".wsp\\:\\[2px\\]{word-spacing:2px;}");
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
  // abbrev parity + <length>/<percentage>/arbitrary/$var/global
  assertRule("align:middle", ".align\\:middle{vertical-align:middle;}");
  assertRule("align:baseline", ".align\\:baseline{vertical-align:baseline;}");
  assertRule("vertical-align:10px", ".vertical-align\\:10px{vertical-align:10px;}");
  assertRule("vertical-align:-0.2em", ".vertical-align\\:-0\\.2em{vertical-align:-0.2em;}");
  assertRule("vertical-align:50%", ".vertical-align\\:50\\%{vertical-align:50%;}");
  assertRule("align:[middle]", ".align\\:\\[middle\\]{vertical-align:middle;}");
  assertRule("align:$x", ".align\\:\\$x{vertical-align:var(--x);}");
  assertRule("vertical-align:inherit", ".vertical-align\\:inherit{vertical-align:inherit;}");
  assertRule("align:inherit", ".align\\:inherit{vertical-align:inherit;}");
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

describe("content-visibility (content-visibility / content-vis)", () => {
  // W3C `visible | auto | hidden` × both prefixes + arbitrary/$var/global
  assertRule("content-visibility:visible", ".content-visibility\\:visible{content-visibility:visible;}");
  assertRule("content-visibility:auto", ".content-visibility\\:auto{content-visibility:auto;}");
  assertRule("content-visibility:hidden", ".content-visibility\\:hidden{content-visibility:hidden;}");
  assertRule("content-vis:visible", ".content-vis\\:visible{content-visibility:visible;}");
  assertRule("content-vis:auto", ".content-vis\\:auto{content-visibility:auto;}");
  assertRule("content-vis:hidden", ".content-vis\\:hidden{content-visibility:hidden;}");
  assertRule("content-visibility:[auto]", ".content-visibility\\:\\[auto\\]{content-visibility:auto;}");
  assertRule("content-vis:$x", ".content-vis\\:\\$x{content-visibility:var(--x);}");
  assertRule("content-visibility:inherit", ".content-visibility\\:inherit{content-visibility:inherit;}");
});

describe("content (CSS content property)", () => {
  // W3C keywords static; empty→"", strings/images/counters/attr via [], $var, globals
  assertRule("content:normal", ".content\\:normal{content:normal;}");
  assertRule("content:none", ".content\\:none{content:none;}");
  assertRule("content:open-quote", ".content\\:open-quote{content:open-quote;}");
  assertRule("content:close-quote", ".content\\:close-quote{content:close-quote;}");
  assertRule("content:no-open-quote", ".content\\:no-open-quote{content:no-open-quote;}");
  assertRule("content:no-close-quote", ".content\\:no-close-quote{content:no-close-quote;}");
  assertRule("content:empty", '.content\\:empty{content:"";}'); // TeaCSS convenience → empty string
  // `content:` no longer collides with align-content; arbitrary string/image/counter/attr via []
  assertRule("content:[attr(data-x)]", ".content\\:\\[attr\\(data-x\\)\\]{content:attr(data-x);}");
  assertRule("content:[counter(n)]", ".content\\:\\[counter\\(n\\)\\]{content:counter(n);}");
  assertRule("content:$x", ".content\\:\\$x{content:var(--x);}");
  assertRule("content:inherit", ".content\\:inherit{content:inherit;}");
});

describe("tab-size (tab-size / tab)", () => {
  // W3C `<number> | <length>`; bare number → unitless integer, length passthrough; both prefixes + [...]/$var/global
  assertRule("tab-size:4", ".tab-size\\:4{tab-size:4;}");
  assertRule("tab-size:0", ".tab-size\\:0{tab-size:0;}");
  assertRule("tab-size:4px", ".tab-size\\:4px{tab-size:4px;}");
  assertRule("tab-size:2em", ".tab-size\\:2em{tab-size:2em;}");
  assertRule("tab:4", ".tab\\:4{tab-size:4;}");
  assertRule("tab:4px", ".tab\\:4px{tab-size:4px;}");
  assertRule("tab:[4]", ".tab\\:\\[4\\]{tab-size:4;}");
  assertRule("tab:$x", ".tab\\:\\$x{tab-size:var(--x);}");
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

describe("counter-reset / counter-increment / counter-set", () => {
  // `none` + name/value pairs via `[…]` (underscores → spaces) + bare name passthrough + `$var`/globals.
  assertRule("counter-reset:none", ".counter-reset\\:none{counter-reset:none;}");
  assertRule("counter-reset:[section_1]", ".counter-reset\\:\\[section_1\\]{counter-reset:section 1;}");
  assertRule("counter-reset:section", ".counter-reset\\:section{counter-reset:section;}");
  assertRule("counter-reset:$x", ".counter-reset\\:\\$x{counter-reset:var(--x);}");
  assertRule("counter-reset:inherit", ".counter-reset\\:inherit{counter-reset:inherit;}");
  assertRule("counter-increment:[c_2]", ".counter-increment\\:\\[c_2\\]{counter-increment:c 2;}");
  assertRule("counter-set:[c_0]", ".counter-set\\:\\[c_0\\]{counter-set:c 0;}");
});
