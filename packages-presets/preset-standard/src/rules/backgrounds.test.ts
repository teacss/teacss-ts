import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("background-color (bg-color)", () => {
  assertRule("bg-color:red-500", ".bg-color\\:red-500{background-color:var(--color-red-500);}");
  assertRule("bg-color:slate-950", ".bg-color\\:slate-950{background-color:var(--color-slate-950);}");
  assertRule("bg-color:red", ".bg-color\\:red{background-color:red;}");
  assertRule("bg-color:transparent", ".bg-color\\:transparent{background-color:transparent;}");
  assertRule("bg-color:current", ".bg-color\\:current{background-color:currentColor;}");
  assertRule("bg-color:#fff", ".bg-color\\:\\#fff{background-color:#fff;}");
  assertRule("bg-color:[#abc]", ".bg-color\\:\\[\\#abc\\]{background-color:#abc;}");
  assertRule("bg-color:red-500/50", ".bg-color\\:red-500\\/50{background-color:color-mix(in oklab, var(--color-red-500) 50%, transparent);}");
  assertRule("bg-color:red/100", ".bg-color\\:red\\/100{background-color:color-mix(in oklab, red 100%, transparent);}");
  assertRule("bg-color:red/101", "");
  assertRule("bg-color:red/nope", "");
  assertRule("bg-color:current/50", ".bg-color\\:current\\/50{background-color:color-mix(in oklab, currentColor 50%, transparent);}");
  // A CSS-wide keyword is not a <color>, so it cannot enter color-mix().
  assertRule("bg-color:inherit/50", "");
  assertRule("bg-color:$x", ".bg-color\\:\\$x{background-color:var(--x);}");
  assertRule("bg-color:$x|red", ".bg-color\\:\\$x\\|red{background-color:var(--x, red);}");
  assertRule("bg-color:$x|rgb(0,0,0)", ".bg-color\\:\\$x\\|rgb\\(0\\,0\\,0\\){background-color:var(--x, rgb(0,0,0));}");
  assertRule("bg-color:$x,red", "");
  assertRule("bg-color:$x/50", ".bg-color\\:\\$x\\/50{background-color:color-mix(in oklab, var(--x) 50%, transparent);}");
  assertRule("bg-color:[lab(50%_40_59.5)]", ".bg-color\\:\\[lab\\(50\\%_40_59\\.5\\)\\]{background-color:lab(50% 40 59.5);}");

  assertRule("bg-color:inherit", ".bg-color\\:inherit{background-color:inherit;}");

  assertRule("bg-color:red-13", "");

  assertRule("background-color:red-500", "");
});

describe("background-position (bg-position)", () => {
  assertRule("bg-position:center", ".bg-position\\:center{background-position:center;}");
  assertRule("bg-position:+10px", ".bg-position\\:\\+10px{background-position:10px;}");
  assertRule("bg-size:1e2px", ".bg-size\\:1e2px{background-size:100px;}");
  // Bare numbers ride the shared --spacing scale with spacing theme keys.
  assertRule("bg-position:4", ".bg-position\\:4{background-position:calc(var(--spacing) * 4);}");
  assertRule("bg-position:1x", ".bg-position\\:1x{background-position:var(--spacing-1x);}");
  assertRule("bg-size:4", ".bg-size\\:4{background-size:calc(var(--spacing) * 4);}");
  assertRule("bg-size:1x", ".bg-size\\:1x{background-size:var(--spacing-1x);}");
  // The spacing-only rpx unit never reaches standard CSS properties.
  assertRule("bg-size:2rpx", "");
  assertRule("bg-position:2rpx", "");
  assertRule("bg-position:top", ".bg-position\\:top{background-position:top;}");
  assertRule("bg-position:top-left", ".bg-position\\:top-left{background-position:top left;}");
  assertRule("bg-position:bottom-right", ".bg-position\\:bottom-right{background-position:bottom right;}");
  assertRule("bg-position:50%", ".bg-position\\:50\\%{background-position:50%;}");
  assertRule("bg-position:10px", ".bg-position\\:10px{background-position:10px;}");
  assertRule("bg-position:[10px_20px]", ".bg-position\\:\\[10px_20px\\]{background-position:10px 20px;}");
  assertRule("bg-position:$x", ".bg-position\\:\\$x{background-position:var(--x);}");
  assertRule("bg-position:inherit", ".bg-position\\:inherit{background-position:inherit;}");
  assertRule("background-position:center", "");
});

describe("unsupported background-position longhands", () => {
  assertRule("bg-position-x:center", "");
  assertRule("bg-position-x:[left_2rem]", "");
  assertRule("bg-position-x:$x", "");

  assertRule("bg-position-y:bottom", "");
  assertRule("bg-position-y:[top_10%]", "");
  assertRule("bg-position-y:$y", "");

  assertRule("bg-position-a:start", "");
  assertRule("bg-position-a:[start_2rem]", "");
  assertRule("bg-position-a:$a", "");

  assertRule("bg-position-c:end", "");
  assertRule("bg-position-c:[end_10%]", "");
  assertRule("bg-position-c:$c", "");
});

describe("background shorthand is unsupported; bg:<value> emits no CSS", () => {
  assertRule("bg:red-500", "");
});

describe("background-origin (bg-origin)", () => {
  assertRule("bg-origin:border-box", ".bg-origin\\:border-box{background-origin:border-box;}");
  assertRule("bg-origin:padding-box", ".bg-origin\\:padding-box{background-origin:padding-box;}");
  assertRule("bg-origin:content-box", ".bg-origin\\:content-box{background-origin:content-box;}");
  assertRule("bg-origin:border", "");
  assertRule("bg-origin:padding", "");
  assertRule("bg-origin:content", "");
  assertRule("bg-origin:[content-box]", ".bg-origin\\:\\[content-box\\]{background-origin:content-box;}");
  assertRule("bg-origin:$x", ".bg-origin\\:\\$x{background-origin:var(--x);}");
  assertRule("bg-origin:inherit", ".bg-origin\\:inherit{background-origin:inherit;}");
});

describe("background-clip (bg-clip)", () => {
  assertRule("bg-clip:border-box", ".bg-clip\\:border-box{background-clip:border-box;}");
  assertRule("bg-clip:padding-box", ".bg-clip\\:padding-box{background-clip:padding-box;}");
  assertRule("bg-clip:content-box", ".bg-clip\\:content-box{background-clip:content-box;}");
  assertRule("bg-clip:text", ".bg-clip\\:text{background-clip:text;}");
  assertRule("bg-clip:border", "");
  assertRule("bg-clip:padding", "");
  assertRule("bg-clip:content", "");
  assertRule("bg-clip:[text]", ".bg-clip\\:\\[text\\]{background-clip:text;}");
  assertRule("bg-clip:$x", ".bg-clip\\:\\$x{background-clip:var(--x);}");
  assertRule("bg-clip:inherit", ".bg-clip\\:inherit{background-clip:inherit;}");
});

describe("background-repeat (bg-repeat)", () => {
  assertRule("bg-repeat:repeat", ".bg-repeat\\:repeat{background-repeat:repeat;}");
  assertRule("bg-repeat:repeat-x", ".bg-repeat\\:repeat-x{background-repeat:repeat-x;}");
  assertRule("bg-repeat:repeat-y", ".bg-repeat\\:repeat-y{background-repeat:repeat-y;}");
  assertRule("bg-repeat:no-repeat", ".bg-repeat\\:no-repeat{background-repeat:no-repeat;}");
  assertRule("bg-repeat:space", ".bg-repeat\\:space{background-repeat:space;}");
  assertRule("bg-repeat:round", ".bg-repeat\\:round{background-repeat:round;}");

  assertRule("bg-repeat:both", "");
  assertRule("bg-repeat:x", "");
  assertRule("bg-repeat:y", "");
  assertRule("bg-repeat:none", "");

  assertRule("bg-repeat:[repeat_space]", ".bg-repeat\\:\\[repeat_space\\]{background-repeat:repeat space;}");
  assertRule("bg-repeat:$x", ".bg-repeat\\:\\$x{background-repeat:var(--x);}");
  assertRule("bg-repeat:inherit", ".bg-repeat\\:inherit{background-repeat:inherit;}");
});

describe("background-image (bg-image)", () => {
  assertRule("bg-image:none", ".bg-image\\:none{background-image:none;}");
  assertRule("bg-image:[url(x.png)]", ".bg-image\\:\\[url\\(x\\.png\\)\\]{background-image:url(x.png);}");
  assertRule("bg-image:[linear-gradient(red,blue)]", ".bg-image\\:\\[linear-gradient\\(red\\,blue\\)\\]{background-image:linear-gradient(red,blue);}");
  assertRule("bg-image:$x", ".bg-image\\:\\$x{background-image:var(--x);}");
  assertRule("bg-image:inherit", ".bg-image\\:inherit{background-image:inherit;}");
});

describe("background-attachment (bg-attachment)", () => {
  assertRule("bg-attachment:scroll", ".bg-attachment\\:scroll{background-attachment:scroll;}");
  assertRule("bg-attachment:fixed", ".bg-attachment\\:fixed{background-attachment:fixed;}");
  assertRule("bg-attachment:local", ".bg-attachment\\:local{background-attachment:local;}");
  assertRule("bg-attachment:[fixed]", ".bg-attachment\\:\\[fixed\\]{background-attachment:fixed;}");
  assertRule("bg-attachment:$x", ".bg-attachment\\:\\$x{background-attachment:var(--x);}");
  assertRule("bg-attachment:inherit", ".bg-attachment\\:inherit{background-attachment:inherit;}");

  assertRule("bg-attach:scroll", "");
});

describe("background-size (bg-size)", () => {
  assertRule("bg-size:cover", ".bg-size\\:cover{background-size:cover;}");
  assertRule("bg-size:contain", ".bg-size\\:contain{background-size:contain;}");
  assertRule("bg-size:auto", ".bg-size\\:auto{background-size:auto;}");
  assertRule("bg-size:full", "");
  assertRule("bg-size:100%", ".bg-size\\:100\\%{background-size:100%;}");

  assertRule("bg-size:50%", ".bg-size\\:50\\%{background-size:50%;}");
  assertRule("bg-size:100px", ".bg-size\\:100px{background-size:100px;}");
  assertRule("bg-size:[200px]", ".bg-size\\:\\[200px\\]{background-size:200px;}");
  assertRule("bg-size:[50%_auto]", ".bg-size\\:\\[50\\%_auto\\]{background-size:50% auto;}");

  assertRule("bg-size:$x", ".bg-size\\:\\$x{background-size:var(--x);}");
  assertRule("bg-size:inherit", ".bg-size\\:inherit{background-size:inherit;}");
});

describe("merge behavior", () => {
  assertMerge(["bg-color:red-500", "bg-color:blue-500"], "bg-color:blue-500");
  assertMerge(["bg-color:red-500", "bg-color:[#abc]/30"], "bg-color:[#abc]/30");
  assertMerge(["bg-position:center", "bg-position:top-left"], "bg-position:top-left");
  assertMerge(["bg-origin:border-box", "bg-origin:content-box"], "bg-origin:content-box");
  assertMerge(["bg-clip:border-box", "bg-clip:text"], "bg-clip:text");
  assertMerge(["bg-repeat:repeat", "bg-repeat:no-repeat"], "bg-repeat:no-repeat");
  assertMerge(["bg-image:none", "bg-image:[url(x.png)]"], "bg-image:[url(x.png)]");
  assertMerge(["bg-attachment:scroll", "bg-attachment:fixed"], "bg-attachment:fixed");
  assertMerge(["bg-size:cover", "bg-size:contain"], "bg-size:contain");

  assertMerge(["bg-color:red-500!", "bg-color:blue-500"], "bg-color:red-500!");
  assertMerge(["bg-color:red-500@hover", "bg-color:blue-500"], "bg-color:red-500@hover bg-color:blue-500");
  assertMerge(["bg-color:red-500@hover", "bg-color:blue-500@hover"], "bg-color:blue-500@hover");
});
