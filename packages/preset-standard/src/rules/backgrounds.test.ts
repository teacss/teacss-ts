import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("background-color (bg-color / bg)", () => {
  // `bg-color:` full form + `bg:` abbrev — `bg` replaces `background` (no spelled-out background-color:)
  assertRule("bg-color:red-06", ".bg-color\\:red-06{background-color:var(--color-red-06);}");
  assertRule("bg-color:current", ".bg-color\\:current{background-color:currentColor;}");
  assertRule("bg-color:[#abc]", ".bg-color\\:\\[\\#abc\\]{background-color:#abc;}");
  assertRule("bg-color:red-06/50", ".bg-color\\:red-06\\/50{background-color:color-mix(in oklab, var(--color-red-06) 50%, transparent);}");
  assertRule("bg-color:inherit", ".bg-color\\:inherit{background-color:inherit;}");
  assertRule("bg-color:red-13", ""); // invalid palette step → no output
  // `bg:` is overloaded so it does NOT resolve globals (ambiguous color vs position) — use bg-color:/bg-position:
  assertRule("bg:inherit", "");
  assertRule("bg:initial", "");
  assertRule("bg:unset", "");
  // spelled-out `background-color:` is not a prefix in this group
  assertRule("background-color:red-06", "");
  // palette: name-NN -> var(--color-name-NN)
  assertRule("bg:red-06", ".bg\\:red-06{background-color:var(--color-red-06);}");
  assertRule("bg:slate-12", ".bg\\:slate-12{background-color:var(--color-slate-12);}");
  // bare color name / keyword / hex = raw CSS value
  assertRule("bg:red", ".bg\\:red{background-color:red;}");
  assertRule("bg:transparent", ".bg\\:transparent{background-color:transparent;}");
  assertRule("bg:currentColor", ".bg\\:currentColor{background-color:currentColor;}");
  // `current` is the shorthand alias for the CSS `currentColor` keyword
  assertRule("bg:current", ".bg\\:current{background-color:currentColor;}");
  assertRule("bg:current/50", ".bg\\:current\\/50{background-color:color-mix(in oklab, currentColor 50%, transparent);}");
  // hex passes through; the `#` in the class name is escaped
  assertRule("bg:#fff", ".bg\\:\\#fff{background-color:#fff;}");
  // opacity after a palette color
  assertRule("bg:red-06/50", ".bg\\:red-06\\/50{background-color:color-mix(in oklab, var(--color-red-06) 50%, transparent);}");
  // invalid palette reference: `red` is a known family but step 13 is absent → no output
  assertRule("bg:red-13", "");
  // ── `bg:` dispatches only format-unambiguous values; css-var (`$x`) and arbitrary (`[…]`)
  //    are ambiguous (color vs position) → no output. Use the explicit bg-color:/bg-position:.
  assertRule("bg:$x", "");
  assertRule("bg:$x/50", "");
  assertRule("bg:[lab(50%_40_59.5)]", "");
  assertRule("bg-color:$x", ".bg-color\\:\\$x{background-color:var(--x);}");
  assertRule("bg-color:$x,red", ".bg-color\\:\\$x\\,red{background-color:var(--x, red);}");
  assertRule("bg-color:$x/50", ".bg-color\\:\\$x\\/50{background-color:color-mix(in oklab, var(--x) 50%, transparent);}");
  assertRule("bg-color:[lab(50%_40_59.5)]", ".bg-color\\:\\[lab\\(50\\%_40_59\\.5\\)\\]{background-color:lab(50% 40 59.5);}");
});

describe("background-position (bg-position / bg)", () => {
  // keywords + combos (placementMap); `bg:` is overloaded (keyword → position, color → background-color)
  assertRule("bg-position:center", ".bg-position\\:center{background-position:center;}");
  assertRule("bg-position:top-left", ".bg-position\\:top-left{background-position:top left;}");
  assertRule("bg:center", ".bg\\:center{background-position:center;}");
  assertRule("bg:top", ".bg\\:top{background-position:top;}");
  assertRule("bg:top-left", ".bg\\:top-left{background-position:top left;}");
  // <length-percentage> on `bg:` is unambiguously a position (distinguishable from colors by format)
  assertRule("bg:50%", ".bg\\:50\\%{background-position:50%;}");
  assertRule("bg:10px", ".bg\\:10px{background-position:10px;}");
  assertRule("bg:2rem", ".bg\\:2rem{background-position:2rem;}");
  // <length-percentage> + arbitrary/$var/global via bg-position:
  assertRule("bg-position:50%", ".bg-position\\:50\\%{background-position:50%;}");
  assertRule("bg-position:10px", ".bg-position\\:10px{background-position:10px;}");
  assertRule("bg-position:[10px_20px]", ".bg-position\\:\\[10px_20px\\]{background-position:10px 20px;}");
  assertRule("bg-position:$x", ".bg-position\\:\\$x{background-position:var(--x);}");
  assertRule("bg-position:inherit", ".bg-position\\:inherit{background-position:inherit;}");
  // spelled-out `background-position:` is not a prefix in this group
  assertRule("background-position:center", "");
});

describe("background-origin (bg-origin)", () => {
  // W3C literal `border-box | padding-box | content-box` + `border`/`padding`/`content` abbrevs (boxMap)
  assertRule("bg-origin:border-box", ".bg-origin\\:border-box{background-origin:border-box;}");
  assertRule("bg-origin:padding-box", ".bg-origin\\:padding-box{background-origin:padding-box;}");
  assertRule("bg-origin:content-box", ".bg-origin\\:content-box{background-origin:content-box;}");
  assertRule("bg-origin:border", ".bg-origin\\:border{background-origin:border-box;}");
  assertRule("bg-origin:padding", ".bg-origin\\:padding{background-origin:padding-box;}");
  assertRule("bg-origin:content", ".bg-origin\\:content{background-origin:content-box;}");
  assertRule("bg-origin:[content-box]", ".bg-origin\\:\\[content-box\\]{background-origin:content-box;}");
  assertRule("bg-origin:$x", ".bg-origin\\:\\$x{background-origin:var(--x);}");
  assertRule("bg-origin:inherit", ".bg-origin\\:inherit{background-origin:inherit;}");
});

describe("background-clip (bg-clip)", () => {
  // W3C literal `border-box | padding-box | content-box | text` + `border`/`padding`/`content` abbrevs (boxMap)
  assertRule("bg-clip:border-box", ".bg-clip\\:border-box{background-clip:border-box;}");
  assertRule("bg-clip:padding-box", ".bg-clip\\:padding-box{background-clip:padding-box;}");
  assertRule("bg-clip:content-box", ".bg-clip\\:content-box{background-clip:content-box;}");
  assertRule("bg-clip:text", ".bg-clip\\:text{background-clip:text;}");
  assertRule("bg-clip:border", ".bg-clip\\:border{background-clip:border-box;}");
  assertRule("bg-clip:padding", ".bg-clip\\:padding{background-clip:padding-box;}");
  assertRule("bg-clip:content", ".bg-clip\\:content{background-clip:content-box;}");
  assertRule("bg-clip:[text]", ".bg-clip\\:\\[text\\]{background-clip:text;}");
  assertRule("bg-clip:$x", ".bg-clip\\:\\$x{background-clip:var(--x);}");
  assertRule("bg-clip:inherit", ".bg-clip\\:inherit{background-clip:inherit;}");
});

describe("background-repeat (bg-repeat)", () => {
  // W3C literal `repeat | repeat-x | repeat-y | space | round | no-repeat`
  assertRule("bg-repeat:repeat", ".bg-repeat\\:repeat{background-repeat:repeat;}");
  assertRule("bg-repeat:repeat-x", ".bg-repeat\\:repeat-x{background-repeat:repeat-x;}");
  assertRule("bg-repeat:repeat-y", ".bg-repeat\\:repeat-y{background-repeat:repeat-y;}");
  assertRule("bg-repeat:no-repeat", ".bg-repeat\\:no-repeat{background-repeat:no-repeat;}");
  assertRule("bg-repeat:space", ".bg-repeat\\:space{background-repeat:space;}");
  assertRule("bg-repeat:round", ".bg-repeat\\:round{background-repeat:round;}");
  // abbrevs (repeatMap): both→repeat, x→repeat-x, y→repeat-y, none→no-repeat
  assertRule("bg-repeat:both", ".bg-repeat\\:both{background-repeat:repeat;}");
  assertRule("bg-repeat:x", ".bg-repeat\\:x{background-repeat:repeat-x;}");
  assertRule("bg-repeat:y", ".bg-repeat\\:y{background-repeat:repeat-y;}");
  assertRule("bg-repeat:none", ".bg-repeat\\:none{background-repeat:no-repeat;}");
  // two-value combos / $var / global
  assertRule("bg-repeat:[repeat_space]", ".bg-repeat\\:\\[repeat_space\\]{background-repeat:repeat space;}");
  assertRule("bg-repeat:$x", ".bg-repeat\\:\\$x{background-repeat:var(--x);}");
  assertRule("bg-repeat:inherit", ".bg-repeat\\:inherit{background-repeat:inherit;}");
});

describe("background-image (bg-image)", () => {
  // W3C `none | <image>`; images (url / gradient / image-set) are arbitrary `[…]`; `$var`/globals via fallback
  assertRule("bg-image:none", ".bg-image\\:none{background-image:none;}");
  assertRule("bg-image:[url(x.png)]", ".bg-image\\:\\[url\\(x\\.png\\)\\]{background-image:url(x.png);}");
  assertRule("bg-image:[linear-gradient(red,blue)]", ".bg-image\\:\\[linear-gradient\\(red\\,blue\\)\\]{background-image:linear-gradient(red,blue);}");
  assertRule("bg-image:$x", ".bg-image\\:\\$x{background-image:var(--x);}");
  assertRule("bg-image:inherit", ".bg-image\\:inherit{background-image:inherit;}");
});

describe("background-attachment (bg-attach)", () => {
  // W3C `scroll | fixed | local` + arbitrary/$var/global
  assertRule("bg-attach:scroll", ".bg-attach\\:scroll{background-attachment:scroll;}");
  assertRule("bg-attach:fixed", ".bg-attach\\:fixed{background-attachment:fixed;}");
  assertRule("bg-attach:local", ".bg-attach\\:local{background-attachment:local;}");
  assertRule("bg-attach:[fixed]", ".bg-attach\\:\\[fixed\\]{background-attachment:fixed;}");
  assertRule("bg-attach:$x", ".bg-attach\\:\\$x{background-attachment:var(--x);}");
  assertRule("bg-attach:inherit", ".bg-attach\\:inherit{background-attachment:inherit;}");
});

describe("background-blend-mode (bg-blend)", () => {
  // every W3C <blend-mode>
  assertRule("bg-blend:normal", ".bg-blend\\:normal{background-blend-mode:normal;}");
  assertRule("bg-blend:multiply", ".bg-blend\\:multiply{background-blend-mode:multiply;}");
  assertRule("bg-blend:screen", ".bg-blend\\:screen{background-blend-mode:screen;}");
  assertRule("bg-blend:overlay", ".bg-blend\\:overlay{background-blend-mode:overlay;}");
  assertRule("bg-blend:darken", ".bg-blend\\:darken{background-blend-mode:darken;}");
  assertRule("bg-blend:lighten", ".bg-blend\\:lighten{background-blend-mode:lighten;}");
  assertRule("bg-blend:color-dodge", ".bg-blend\\:color-dodge{background-blend-mode:color-dodge;}");
  assertRule("bg-blend:color-burn", ".bg-blend\\:color-burn{background-blend-mode:color-burn;}");
  assertRule("bg-blend:hard-light", ".bg-blend\\:hard-light{background-blend-mode:hard-light;}");
  assertRule("bg-blend:soft-light", ".bg-blend\\:soft-light{background-blend-mode:soft-light;}");
  assertRule("bg-blend:difference", ".bg-blend\\:difference{background-blend-mode:difference;}");
  assertRule("bg-blend:exclusion", ".bg-blend\\:exclusion{background-blend-mode:exclusion;}");
  assertRule("bg-blend:hue", ".bg-blend\\:hue{background-blend-mode:hue;}");
  assertRule("bg-blend:saturation", ".bg-blend\\:saturation{background-blend-mode:saturation;}");
  assertRule("bg-blend:color", ".bg-blend\\:color{background-blend-mode:color;}");
  assertRule("bg-blend:luminosity", ".bg-blend\\:luminosity{background-blend-mode:luminosity;}");
  // arbitrary / $var / global
  assertRule("bg-blend:[multiply]", ".bg-blend\\:\\[multiply\\]{background-blend-mode:multiply;}");
  assertRule("bg-blend:$x", ".bg-blend\\:\\$x{background-blend-mode:var(--x);}");
  assertRule("bg-blend:inherit", ".bg-blend\\:inherit{background-blend-mode:inherit;}");
});

describe("background-size (bg-size)", () => {
  // W3C `cover | contain | [ <length-percentage> | auto ]{1,2}`; `full`→100%
  assertRule("bg-size:cover", ".bg-size\\:cover{background-size:cover;}");
  assertRule("bg-size:contain", ".bg-size\\:contain{background-size:contain;}");
  assertRule("bg-size:auto", ".bg-size\\:auto{background-size:auto;}");
  assertRule("bg-size:full", ".bg-size\\:full{background-size:100%;}");
  // single <length-percentage> (bare) + two-value combos
  assertRule("bg-size:50%", ".bg-size\\:50\\%{background-size:50%;}");
  assertRule("bg-size:100px", ".bg-size\\:100px{background-size:100px;}");
  assertRule("bg-size:[200px]", ".bg-size\\:\\[200px\\]{background-size:200px;}");
  assertRule("bg-size:[50%_auto]", ".bg-size\\:\\[50\\%_auto\\]{background-size:50% auto;}");
  // $var / global
  assertRule("bg-size:$x", ".bg-size\\:\\$x{background-size:var(--x);}");
  assertRule("bg-size:inherit", ".bg-size\\:inherit{background-size:inherit;}");
});

describe("W3C: global keywords", () => {
  assertRule("bg-clip:inherit", ".bg-clip\\:inherit{background-clip:inherit;}");
  assertRule("bg-size:inherit", ".bg-size\\:inherit{background-size:inherit;}");
  assertRule("bg-repeat:inherit", ".bg-repeat\\:inherit{background-repeat:inherit;}");
});
