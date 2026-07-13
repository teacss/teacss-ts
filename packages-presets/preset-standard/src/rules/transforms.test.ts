import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

const TR = "var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0)";

const SC = "var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1)";

const TF = "var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,)";

describe("perspective", () => {
  assertRule("perspective:none", ".perspective\\:none{perspective:none;}");

  assertRule("perspective:0", ".perspective\\:0{perspective:0px;}");
  assertRule("perspective:800", ".perspective\\:800{perspective:800px;}");
  assertRule("perspective:1.5", ".perspective\\:1\\.5{perspective:1.5px;}");
  assertRule("perspective:-100", "");

  assertRule("perspective:800px", ".perspective\\:800px{perspective:800px;}");
  assertRule("perspective:2rem", ".perspective\\:2rem{perspective:2rem;}");
  assertRule("perspective:px", "");
  assertRule("perspective:rpx", "");
  assertRule("perspective:50%", "");

  assertRule("perspective:[800px]", ".perspective\\:\\[800px\\]{perspective:800px;}");
  assertRule("perspective:[px]", "");
  assertRule("perspective:[50vmin]", ".perspective\\:\\[50vmin\\]{perspective:50vmin;}");
  assertRule("perspective:[-1px]", "");
  assertRule("perspective:[50%]", "");
  assertRule("perspective:[calc(100px_+_1rem)]", ".perspective\\:\\[calc\\(100px_\\+_1rem\\)\\]{perspective:calc(100px + 1rem);}");
  assertRule("perspective:$x", ".perspective\\:\\$x{perspective:var(--x);}");

  assertRule("perspective:inherit", ".perspective\\:inherit{perspective:inherit;}");
  assertRule("perspective:initial", ".perspective\\:initial{perspective:initial;}");
  assertRule("perspective:revert", ".perspective\\:revert{perspective:revert;}");
  assertRule("perspective:revert-layer", ".perspective\\:revert-layer{perspective:revert-layer;}");
  assertRule("perspective:unset", ".perspective\\:unset{perspective:unset;}");

  assertRule("perspective:foo", "");
});

describe("perspective-origin", () => {
  assertRule("perspective-origin:top", ".perspective-origin\\:top{perspective-origin:top;}");
  assertRule("perspective-origin:bottom", ".perspective-origin\\:bottom{perspective-origin:bottom;}");
  assertRule("perspective-origin:left", ".perspective-origin\\:left{perspective-origin:left;}");
  assertRule("perspective-origin:right", ".perspective-origin\\:right{perspective-origin:right;}");
  assertRule("perspective-origin:center", ".perspective-origin\\:center{perspective-origin:center;}");
  assertRule("perspective-origin:top-left", ".perspective-origin\\:top-left{perspective-origin:top left;}");
  assertRule("perspective-origin:top-right", ".perspective-origin\\:top-right{perspective-origin:top right;}");
  assertRule("perspective-origin:bottom-left", ".perspective-origin\\:bottom-left{perspective-origin:bottom left;}");
  assertRule("perspective-origin:bottom-right", ".perspective-origin\\:bottom-right{perspective-origin:bottom right;}");

  assertRule("perspective-origin:inherit", ".perspective-origin\\:inherit{perspective-origin:inherit;}");
  assertRule("perspective-origin:initial", ".perspective-origin\\:initial{perspective-origin:initial;}");
  assertRule("perspective-origin:revert", ".perspective-origin\\:revert{perspective-origin:revert;}");
  assertRule("perspective-origin:revert-layer", ".perspective-origin\\:revert-layer{perspective-origin:revert-layer;}");
  assertRule("perspective-origin:unset", ".perspective-origin\\:unset{perspective-origin:unset;}");

  assertRule("perspective-origin:[10px_20px]", ".perspective-origin\\:\\[10px_20px\\]{perspective-origin:10px 20px;}");
  assertRule("perspective-origin:[left_center]", ".perspective-origin\\:\\[left_center\\]{perspective-origin:left center;}");
  assertRule("perspective-origin:[50%_50%]", ".perspective-origin\\:\\[50\\%_50\\%\\]{perspective-origin:50% 50%;}");
  assertRule("perspective-origin:$x", ".perspective-origin\\:\\$x{perspective-origin:var(--x);}");

  assertRule("perspective-origin:50%", "");
});

describe("transform-origin", () => {
  assertRule("transform-origin:top", ".transform-origin\\:top{transform-origin:top;}");
  assertRule("transform-origin:bottom", ".transform-origin\\:bottom{transform-origin:bottom;}");
  assertRule("transform-origin:left", ".transform-origin\\:left{transform-origin:left;}");
  assertRule("transform-origin:right", ".transform-origin\\:right{transform-origin:right;}");
  assertRule("transform-origin:center", ".transform-origin\\:center{transform-origin:center;}");
  assertRule("transform-origin:top-left", ".transform-origin\\:top-left{transform-origin:top left;}");
  assertRule("transform-origin:top-right", ".transform-origin\\:top-right{transform-origin:top right;}");
  assertRule("transform-origin:bottom-left", ".transform-origin\\:bottom-left{transform-origin:bottom left;}");
  assertRule("transform-origin:bottom-right", ".transform-origin\\:bottom-right{transform-origin:bottom right;}");

  assertRule("transform-origin:inherit", ".transform-origin\\:inherit{transform-origin:inherit;}");
  assertRule("transform-origin:initial", ".transform-origin\\:initial{transform-origin:initial;}");
  assertRule("transform-origin:revert", ".transform-origin\\:revert{transform-origin:revert;}");
  assertRule("transform-origin:revert-layer", ".transform-origin\\:revert-layer{transform-origin:revert-layer;}");
  assertRule("transform-origin:unset", ".transform-origin\\:unset{transform-origin:unset;}");

  assertRule("transform-origin:[10px_20px]", ".transform-origin\\:\\[10px_20px\\]{transform-origin:10px 20px;}");
  assertRule("transform-origin:[left_center]", ".transform-origin\\:\\[left_center\\]{transform-origin:left center;}");
  assertRule("transform-origin:[50%_50%]", ".transform-origin\\:\\[50\\%_50\\%\\]{transform-origin:50% 50%;}");
  assertRule("transform-origin:[center_top_8px]", ".transform-origin\\:\\[center_top_8px\\]{transform-origin:center top 8px;}");
  assertRule("transform-origin:$x", ".transform-origin\\:\\$x{transform-origin:var(--x);}");

  assertRule("transform-origin:50%", "");

  assertRule("origin:center", "");
  assertRule("origin-top", "");
  assertRule("transform-origin-top", "");
});

describe("translate", () => {
  assertRule("translate:4", `.translate\\:4{--T-translate-x:calc(var(--spacing) * 4);translate:${TR};}`);
  assertRule("translate-x:4", `.translate-x\\:4{--T-translate-x:calc(var(--spacing) * 4);translate:${TR};}`);
  assertRule("translate-y:8", `.translate-y\\:8{--T-translate-y:calc(var(--spacing) * 8);translate:${TR};}`);
  assertRule("translate-z:2", `.translate-z\\:2{--T-translate-z:calc(var(--spacing) * 2);translate:${TR};}`);
  assertRule("translate-z:[-12px]", `.translate-z\\:\\[-12px\\]{--T-translate-z:-12px;translate:${TR};}`);
  assertRule("translate-x:-4", `.translate-x\\:-4{--T-translate-x:calc(var(--spacing) * -4);translate:${TR};}`);
  assertRule("translate-y:full", `.translate-y\\:full{--T-translate-y:100%;translate:${TR};}`);
  assertRule("translate-x:1/2", `.translate-x\\:1\\/2{--T-translate-x:50%;translate:${TR};}`);
  assertRule("translate-x:1/0", "");
  assertRule("translate-x:[10px]", `.translate-x\\:\\[10px\\]{--T-translate-x:10px;translate:${TR};}`);
  assertRule("translate-x:$x", `.translate-x\\:\\$x{--T-translate-x:var(--x);translate:${TR};}`);
  assertRule("translate:[10px]", `.translate\\:\\[10px\\]{--T-translate-x:10px;translate:${TR};}`);
  assertRule("translate:$x", ".translate\\:\\$x{translate:var(--x);}");
  assertRule("translate:[8px_4px]", `.translate\\:\\[8px_4px\\]{--T-translate-x:8px;--T-translate-y:4px;translate:${TR};}`);
  assertRule("translate:[8px_4px_2px]", `.translate\\:\\[8px_4px_2px\\]{--T-translate-x:8px;--T-translate-y:4px;--T-translate-z:2px;translate:${TR};}`);
  assertRule("translate:[8px_4px_50%]", "");
  assertRule("translate:[-px]", "");
  assertRule("translate:[px]", "");
  assertRule("translate:[-px_2px]", "");
  assertRule("translate:[2px_3px_-px]", "");
  assertRule("translate:[calc(100%_-_1rem)_4px]", `.translate\\:\\[calc\\(100\\%_-_1rem\\)_4px\\]{--T-translate-x:calc(100% - 1rem);--T-translate-y:4px;translate:${TR};}`);
  assertRule("translate:[8px,4px]", "");
  assertRule("translate-x:[8px_4px]", "");
  assertRule("translate-z:full", "");
  assertRule("translate-z:1/2", "");
  assertRule("translate-z:50%", "");
  assertRule("translate-z:[50%]", "");
  assertRule("translate-z:[px]", "");
  assertRule(["translate-x:4", "translate-y:8"], `.translate-x\\:4{--T-translate-x:calc(var(--spacing) * 4);translate:${TR};}.translate-y\\:8{--T-translate-y:calc(var(--spacing) * 8);translate:${TR};}`);
  assertRule("translate:none", ".translate\\:none{translate:none;}");
  assertRule("translate-x:none", "");
  assertRule("translate-y:none", "");
  assertRule("translate-z:none", "");
  assertRule("translate-x:inherit", "");
  assertRule("translate-y:initial", "");
  assertRule("translate-z:unset", "");
  assertRule("translate:foo", "");

  assertMerge(["translate:4", "translate-x:8"], "translate-x:8");
  assertMerge(["translate-x:8", "translate:4"], "translate:4");
  assertMerge(["translate:4", "translate-y:8"], "translate:4 translate-y:8");
  assertMerge(["translate-y:8", "translate:4"], "translate-y:8 translate:4");
  assertMerge(["translate-x:4", "translate-x:8"], "translate-x:8");
  assertMerge(["translate-y:4", "translate-y:8"], "translate-y:8");
  assertMerge(["translate-x:4", "translate-y:8"], "translate-x:4 translate-y:8");
  assertMerge(["translate:4", "translate-z:2"], "translate:4 translate-z:2");
  assertMerge(["translate-z:2", "translate:4"], "translate-z:2 translate:4");
  assertMerge(["translate-z:2", "translate:[8px_4px_6px]"], "translate:[8px_4px_6px]");
  assertMerge(["translate:[8px_4px_6px]", "translate-z:2"], "translate:[8px_4px_6px] translate-z:2");
  assertMerge(["translate-z:2", "translate:none"], "translate:none");
  assertMerge(["translate:none", "translate-z:2"], "translate-z:2");
  assertMerge(["translate:none", "translate:4"], "translate:4");
  assertMerge(["translate:4", "translate:none"], "translate:none");
  assertMerge(["translate:$x", "translate:4"], "translate:4");
  assertMerge(["translate:4", "translate:$x"], "translate:$x");
  assertMerge(["translate:[none]", "translate:4"], "translate:4");
  assertMerge(["translate:[var(--x)]", "translate:4"], "translate:4");
  assertMerge(["translate:none", "translate:4!"], "translate:4!");
  assertMerge(["translate:4!", "translate:none"], "translate:4!");
  assertMerge(["translate:4!", "translate-x:8"], "translate:4!");
  assertMerge(["translate-x:8", "translate:4!"], "translate:4!");
  assertMerge(["translate:4@hover", "translate-x:8"], "translate:4@hover translate-x:8");
  assertMerge(["translate-x:8@hover", "translate:4@hover"], "translate:4@hover");
});

describe("rotate", () => {
  assertRule("rotate:45", ".rotate\\:45{rotate:45deg;}");
  assertRule("rotate:0", ".rotate\\:0{rotate:0;}");
  assertRule("rotate:-45", ".rotate\\:-45{rotate:-45deg;}");
  assertRule("rotate:none", ".rotate\\:none{rotate:none;}");
  assertRule("rotate:[0.5turn]", ".rotate\\:\\[0\\.5turn\\]{rotate:0.5turn;}");
  assertRule("rotate:[x_45deg]", ".rotate\\:\\[x_45deg\\]{rotate:x 45deg;}");
  assertRule("rotate:[1_1_0_45deg]", ".rotate\\:\\[1_1_0_45deg\\]{rotate:1 1 0 45deg;}");
  assertRule("rotate:[1deg_2deg]", "");
  assertRule("rotate:$x", ".rotate\\:\\$x{rotate:var(--x);}");
  assertRule("rotate:inherit", ".rotate\\:inherit{rotate:inherit;}");
  assertRule("rotate-x:90", `.rotate-x\\:90{--T-rotate-x:rotateX(90deg);transform:${TF};}`);
  assertRule("rotate-y:90", `.rotate-y\\:90{--T-rotate-y:rotateY(90deg);transform:${TF};}`);
  assertRule("rotate-z:90", `.rotate-z\\:90{--T-rotate-z:rotateZ(90deg);transform:${TF};}`);
  assertRule("rotate-x:[0.5turn]", `.rotate-x\\:\\[0\\.5turn\\]{--T-rotate-x:rotateX(0.5turn);transform:${TF};}`);
  assertRule("rotate-x:[1deg_2deg]", "");
  assertRule("rotate-x:$x", `.rotate-x\\:\\$x{--T-rotate-x:rotateX(var(--x));transform:${TF};}`);
  assertRule("rotate-x:inherit", "");
  assertRule("rotate-y:initial", "");
  assertRule("rotate-z:unset", "");
  assertRule(["rotate-x:45", "rotate-y:30"], `.rotate-x\\:45{--T-rotate-x:rotateX(45deg);transform:${TF};}.rotate-y\\:30{--T-rotate-y:rotateY(30deg);transform:${TF};}`);
});

describe("scale", () => {
  assertRule("scale:50", `.scale\\:50{--T-scale-x:50%;--T-scale-y:50%;scale:${SC};}`);
  assertRule("scale-x:75", `.scale-x\\:75{--T-scale-x:75%;scale:${SC};}`);
  assertRule("scale-y:75", `.scale-y\\:75{--T-scale-y:75%;scale:${SC};}`);
  assertRule("scale-z:75", `.scale-z\\:75{--T-scale-z:75%;scale:${SC};}`);
  assertRule("scale-x:-1", `.scale-x\\:-1{--T-scale-x:-1%;scale:${SC};}`);
  assertRule("scale:[1.5]", `.scale\\:\\[1\\.5\\]{--T-scale-x:1.5;--T-scale-y:1.5;scale:${SC};}`);
  assertRule("scale:[1_2]", `.scale\\:\\[1_2\\]{--T-scale-x:1;--T-scale-y:2;scale:${SC};}`);
  assertRule("scale:[1_2_3]", `.scale\\:\\[1_2_3\\]{--T-scale-x:1;--T-scale-y:2;--T-scale-z:3;scale:${SC};}`);
  assertRule("scale-x:[1.25]", `.scale-x\\:\\[1\\.25\\]{--T-scale-x:1.25;scale:${SC};}`);
  assertRule("scale-x:[1_2]", "");
  assertRule("scale:$x", ".scale\\:\\$x{scale:var(--x);}");
  assertRule("scale:garbage%", "");
  assertRule("scale:1..2%", "");
  assertRule("scale:1/0", "");
  assertRule("scale:1/2/3", "");
  assertRule(["scale-x:50", "scale-y:75"], `.scale-x\\:50{--T-scale-x:50%;scale:${SC};}.scale-y\\:75{--T-scale-y:75%;scale:${SC};}`);
  assertRule("scale:none", ".scale\\:none{scale:none;}");
  assertRule("scale-x:none", "");
  assertRule("scale-y:none", "");
  assertRule("scale-z:none", "");
  assertRule("scale:inherit", ".scale\\:inherit{scale:inherit;}");
  assertRule("scale:[inherit]", ".scale\\:\\[inherit\\]{scale:inherit;}");
  assertRule("scale:[none]", ".scale\\:\\[none\\]{scale:none;}");
  assertRule("scale:[var(--x)]", ".scale\\:\\[var\\(--x\\)\\]{scale:var(--x);}");
  assertRule("scale-x:inherit", "");
  assertRule("scale-y:initial", "");
  assertRule("scale-z:unset", "");
  assertRule("scale:foo", "");

  assertMerge(["scale:50", "scale-x:75"], "scale:50 scale-x:75");
  assertMerge(["scale-x:75", "scale:50"], "scale:50");
  assertMerge(["scale:50", "scale-y:75"], "scale:50 scale-y:75");
  assertMerge(["scale-y:75", "scale:50"], "scale:50");
  assertMerge(["scale-x:50", "scale-x:75"], "scale-x:75");
  assertMerge(["scale-y:50", "scale-y:75"], "scale-y:75");
  assertMerge(["scale-x:50", "scale-y:75"], "scale-x:50 scale-y:75");
  assertMerge(["scale:50", "scale-z:75"], "scale:50 scale-z:75");
  assertMerge(["scale-z:75", "scale:50"], "scale-z:75 scale:50");
  assertMerge(["scale-z:75", "scale:[1_2_3]"], "scale:[1_2_3]");
  assertMerge(["scale:[1_2_3]", "scale-z:75"], "scale:[1_2_3] scale-z:75");
  assertMerge(["scale-z:75", "scale:none"], "scale:none");
  assertMerge(["scale:none", "scale-z:75"], "scale-z:75");
  assertMerge(["scale:none", "scale:50"], "scale:50");
  assertMerge(["scale:50", "scale:none"], "scale:none");
  assertMerge(["scale:$x", "scale:50"], "scale:50");
  assertMerge(["scale:50", "scale:$x"], "scale:$x");
  assertMerge(["scale:[none]", "scale:50"], "scale:50");
  assertMerge(["scale:[var(--x)]", "scale:50"], "scale:50");
  assertMerge(["scale:none", "scale:50!"], "scale:50!");
  assertMerge(["scale:50!", "scale:none"], "scale:50!");
  assertMerge(["scale:50!", "scale-y:75"], "scale:50!");
  assertMerge(["scale-y:75", "scale:50!"], "scale:50!");
  assertMerge(["scale:50@hover", "scale-y:75"], "scale:50@hover scale-y:75");
  assertMerge(["scale-y:75@hover", "scale:50@hover"], "scale:50@hover");
});

describe("skew", () => {
  assertRule("skew:6", `.skew\\:6{--T-skew:skew(6deg);transform:${TF};}`);
  assertRule("skew:[0.5turn]", `.skew\\:\\[0\\.5turn\\]{--T-skew:skew(0.5turn);transform:${TF};}`);
  assertRule("skew:[1deg_2deg]", `.skew\\:\\[1deg_2deg\\]{--T-skew:skew(1deg, 2deg);transform:${TF};}`);
  assertRule("skew:[1deg_2deg_3deg]", "");
  assertRule("skew:$x", `.skew\\:\\$x{--T-skew:skew(var(--x));transform:${TF};}`);
  assertRule("skew-x:6", `.skew-x\\:6{--T-skew-x:skewX(6deg);transform:${TF};}`);
  assertRule("skew-y:12", `.skew-y\\:12{--T-skew-y:skewY(12deg);transform:${TF};}`);
  assertRule("skew-x:-6", `.skew-x\\:-6{--T-skew-x:skewX(-6deg);transform:${TF};}`);
  assertRule("skew-x:[0.5turn]", `.skew-x\\:\\[0\\.5turn\\]{--T-skew-x:skewX(0.5turn);transform:${TF};}`);
  assertRule("skew-x:[1deg_2deg]", "");
  assertRule(["rotate-z:90", "skew-x:6"], `.rotate-z\\:90{--T-rotate-z:rotateZ(90deg);transform:${TF};}.skew-x\\:6{--T-skew-x:skewX(6deg);transform:${TF};}`);

  assertMerge(["skew:6", "skew-x:12"], "skew:6 skew-x:12");
  assertMerge(["skew-x:12", "skew:6"], "skew-x:12 skew:6");
  assertMerge(["skew:6", "skew-y:12"], "skew:6 skew-y:12");
  assertMerge(["skew-y:12", "skew:6"], "skew-y:12 skew:6");
  assertMerge(["skew-x:6", "skew-x:12"], "skew-x:12");
  assertMerge(["skew-y:6", "skew-y:12"], "skew-y:12");
  assertMerge(["skew-x:6", "skew-y:12"], "skew-x:6 skew-y:12");
  assertMerge(["skew:6!", "skew-x:12"], "skew:6! skew-x:12");
  assertMerge(["skew-x:12", "skew:6!"], "skew-x:12 skew:6!");
  assertMerge(["skew:6@hover", "skew-x:12"], "skew:6@hover skew-x:12");
  assertMerge(["skew-x:12@hover", "skew:6@hover"], "skew-x:12@hover skew:6@hover");
});

describe("transform-box", () => {
  assertRule("transform-box:border", ".transform-box\\:border{transform-box:border-box;}");
  assertRule("transform-box:content", ".transform-box\\:content{transform-box:content-box;}");
  assertRule("transform-box:fill", ".transform-box\\:fill{transform-box:fill-box;}");
  assertRule("transform-box:stroke", ".transform-box\\:stroke{transform-box:stroke-box;}");
  assertRule("transform-box:view", ".transform-box\\:view{transform-box:view-box;}");
  assertRule("transform-box:border-box", "");
  assertRule("transform-box:inherit", ".transform-box\\:inherit{transform-box:inherit;}");
  assertRule("transform-box:[border-box]", ".transform-box\\:\\[border-box\\]{transform-box:border-box;}");
  assertRule("transform-box:$box", ".transform-box\\:\\$box{transform-box:var(--box);}");
  assertRule("transform:border", "");
});

describe("transform-style", () => {
  assertRule("transform-style:flat", ".transform-style\\:flat{transform-style:flat;}");
  assertRule("transform-style:3d", ".transform-style\\:3d{transform-style:preserve-3d;}");
  assertRule("transform-style:preserve-3d", "");
  assertRule("transform-style:inherit", ".transform-style\\:inherit{transform-style:inherit;}");
  assertRule("transform-style:[preserve-3d]", ".transform-style\\:\\[preserve-3d\\]{transform-style:preserve-3d;}");
  assertRule("transform-style:$style", ".transform-style\\:\\$style{transform-style:var(--style);}");
  assertRule("transform:flat", "");
});

describe("transform (shorthand)", () => {
  assertRule("transform:none", ".transform\\:none{transform:none;}");
  assertRule("transform:[rotate(5deg)]", ".transform\\:\\[rotate\\(5deg\\)\\]{transform:rotate(5deg);}");
  assertRule("transform:[scale(2)]", ".transform\\:\\[scale\\(2\\)\\]{transform:scale(2);}");
  assertRule("transform:[translateX(10px)_rotate(5deg)]", ".transform\\:\\[translateX\\(10px\\)_rotate\\(5deg\\)\\]{transform:translateX(10px) rotate(5deg);}");
  assertRule("transform:[var(--x)]", ".transform\\:\\[var\\(--x\\)\\]{transform:var(--x);}");
  assertRule("transform:$x", ".transform\\:\\$x{transform:var(--x);}");
  assertRule("transform:inherit", ".transform\\:inherit{transform:inherit;}");
  assertRule("transform:initial", ".transform\\:initial{transform:initial;}");
  assertRule("transform:revert", ".transform\\:revert{transform:revert;}");
  assertRule("transform:revert-layer", ".transform\\:revert-layer{transform:revert-layer;}");
  assertRule("transform:unset", ".transform\\:unset{transform:unset;}");
  assertRule("transform:rotate(5deg)", "");
  assertRule("rotate:1..2", "");
});

describe("zoom", () => {
  assertRule("zoom:normal", "");
  assertRule("zoom:reset", "");
  assertRule("zoom:0", ".zoom\\:0{zoom:0;}");
  assertRule("zoom:50", ".zoom\\:50{zoom:50;}");
  assertRule("zoom:100", ".zoom\\:100{zoom:100;}");
  assertRule("zoom:150", ".zoom\\:150{zoom:150;}");
  assertRule("zoom:1.5", ".zoom\\:1\\.5{zoom:1.5;}");
  assertRule("zoom:50%", ".zoom\\:50\\%{zoom:50%;}");
  assertRule("zoom:-50", "");
  assertRule("zoom:-0.5", "");
  assertRule("zoom:-50%", "");
  assertRule("zoom:[2]", ".zoom\\:\\[2\\]{zoom:2;}");
  assertRule("zoom:[1.5]", ".zoom\\:\\[1\\.5\\]{zoom:1.5;}");
  assertRule("zoom:[150%]", ".zoom\\:\\[150\\%\\]{zoom:150%;}");
  assertRule("zoom:$x", ".zoom\\:\\$x{zoom:var(--x);}");
  assertRule("zoom:inherit", ".zoom\\:inherit{zoom:inherit;}");
  assertRule("zoom:initial", ".zoom\\:initial{zoom:initial;}");
  assertRule("zoom:revert", ".zoom\\:revert{zoom:revert;}");
  assertRule("zoom:revert-layer", ".zoom\\:revert-layer{zoom:revert-layer;}");
  assertRule("zoom:unset", ".zoom\\:unset{zoom:unset;}");
  assertRule("zoom:foo", "");
  assertRule("zoom-50", "");
});

describe("W3C: translate global keywords (no doubling)", () => {
  assertRule("translate:inherit", ".translate\\:inherit{translate:inherit;}");
  assertRule("translate:[inherit]", ".translate\\:\\[inherit\\]{translate:inherit;}");
  assertRule("translate:[none]", ".translate\\:\\[none\\]{translate:none;}");
  assertRule("translate:[var(--x)]", ".translate\\:\\[var\\(--x\\)\\]{translate:var(--x);}");
});

describe("backface-visibility (backface-vis)", () => {
  assertRule("backface-vis:visible", ".backface-vis\\:visible{backface-visibility:visible;}");
  assertRule("backface-vis:hidden", ".backface-vis\\:hidden{backface-visibility:hidden;}");
  assertRule("backface-vis:inherit", ".backface-vis\\:inherit{backface-visibility:inherit;}");
  assertRule("backface-vis:unset", ".backface-vis\\:unset{backface-visibility:unset;}");
  assertRule("backface-vis:$x", ".backface-vis\\:\\$x{backface-visibility:var(--x);}");
  assertRule("backface-vis:[visible]", ".backface-vis\\:\\[visible\\]{backface-visibility:visible;}");
  assertRule("backface-vis:foo", "");
  assertRule("backface-visibility:hidden", "");
  assertRule("backface:hidden", "");
});

describe("offset-path (CSS Motion Path)", () => {
  assertRule("offset-path:none", ".offset-path\\:none{offset-path:none;}");
  assertRule("offset-path:[ray(45deg)]", ".offset-path\\:\\[ray\\(45deg\\)\\]{offset-path:ray(45deg);}");
  assertRule("offset-path:[circle(50%)]", ".offset-path\\:\\[circle\\(50\\%\\)\\]{offset-path:circle(50%);}");
  assertRule("offset-path:border-box", ".offset-path\\:border-box{offset-path:border-box;}");
  assertRule("offset-path:$x", ".offset-path\\:\\$x{offset-path:var(--x);}");
  assertRule("offset-path:inherit", ".offset-path\\:inherit{offset-path:inherit;}");
  assertRule("offset-path:initial", ".offset-path\\:initial{offset-path:initial;}");
  assertRule("offset-path:revert", ".offset-path\\:revert{offset-path:revert;}");
  assertRule("offset-path:revert-layer", ".offset-path\\:revert-layer{offset-path:revert-layer;}");
  assertRule("offset-path:unset", ".offset-path\\:unset{offset-path:unset;}");
});

describe("offset-distance", () => {
  assertRule("offset-distance:0", ".offset-distance\\:0{offset-distance:0;}");
  assertRule("offset-distance:10", ".offset-distance\\:10{offset-distance:2.5rem;}");
  assertRule("offset-distance:50%", ".offset-distance\\:50\\%{offset-distance:50%;}");
  assertRule("offset-distance:100%", ".offset-distance\\:100\\%{offset-distance:100%;}");
  assertRule("offset-distance:[10px]", ".offset-distance\\:\\[10px\\]{offset-distance:10px;}");
  assertRule("offset-distance:$x", ".offset-distance\\:\\$x{offset-distance:var(--x);}");
  assertRule("offset-distance:inherit", ".offset-distance\\:inherit{offset-distance:inherit;}");
  assertRule("offset-distance:unset", ".offset-distance\\:unset{offset-distance:unset;}");
});

describe("offset-rotate", () => {
  assertRule("offset-rotate:auto", ".offset-rotate\\:auto{offset-rotate:auto;}");
  assertRule("offset-rotate:reverse", ".offset-rotate\\:reverse{offset-rotate:reverse;}");
  assertRule("offset-rotate:90deg", ".offset-rotate\\:90deg{offset-rotate:90deg;}");
  assertRule("offset-rotate:[auto_90deg]", ".offset-rotate\\:\\[auto_90deg\\]{offset-rotate:auto 90deg;}");
  assertRule("offset-rotate:$x", ".offset-rotate\\:\\$x{offset-rotate:var(--x);}");
  assertRule("offset-rotate:inherit", ".offset-rotate\\:inherit{offset-rotate:inherit;}");
  assertRule("offset-rotate:unset", ".offset-rotate\\:unset{offset-rotate:unset;}");
});

describe("offset-anchor", () => {
  assertRule("offset-anchor:auto", ".offset-anchor\\:auto{offset-anchor:auto;}");
  assertRule("offset-anchor:center", ".offset-anchor\\:center{offset-anchor:center;}");
  assertRule("offset-anchor:[top_left]", ".offset-anchor\\:\\[top_left\\]{offset-anchor:top left;}");
  assertRule("offset-anchor:$x", ".offset-anchor\\:\\$x{offset-anchor:var(--x);}");
  assertRule("offset-anchor:inherit", ".offset-anchor\\:inherit{offset-anchor:inherit;}");
  assertRule("offset-anchor:unset", ".offset-anchor\\:unset{offset-anchor:unset;}");
});

describe("offset-position", () => {
  assertRule("offset-position:normal", ".offset-position\\:normal{offset-position:normal;}");
  assertRule("offset-position:auto", ".offset-position\\:auto{offset-position:auto;}");
  assertRule("offset-position:[top_left]", ".offset-position\\:\\[top_left\\]{offset-position:top left;}");
  assertRule("offset-position:$x", ".offset-position\\:\\$x{offset-position:var(--x);}");
  assertRule("offset-position:inherit", ".offset-position\\:inherit{offset-position:inherit;}");
  assertRule("offset-position:unset", ".offset-position\\:unset{offset-position:unset;}");
});
