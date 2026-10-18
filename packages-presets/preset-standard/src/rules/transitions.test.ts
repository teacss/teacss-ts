import { describe } from "bun:test";
import { assertMatched, assertMerge, assertRule } from "../../tests/testers";

describe("transition", () => {
  assertRule("transition:full", "");
  assertRule("transition", "");
  assertRule("transition:all", "");
  assertRule("transition:colors", "");
  assertRule("transition:opacity", "");
  assertRule("transition:shadow", "");
  assertRule("transition:transform", "");
  assertRule("transition:none", ".transition\\:none{transition:none;}");
  assertRule("transition:[width]", ".transition\\:\\[width\\]{transition:width;}");
  assertRule("transition:[opacity,transform]", ".transition\\:\\[opacity\\,transform\\]{transition:opacity,transform;}");
  assertRule("transition:$x", ".transition\\:\\$x{transition:var(--x);}");
  assertRule("transition:inherit", ".transition\\:inherit{transition:inherit;}");
  assertRule("transition:foo", "");
  assertRule("transition:constructor", "");
  assertRule("transition:toString", "");
  assertRule("transition:__proto__", "");

  assertMerge(["transition:none", "transition-property:opacity"], "transition:none transition-property:opacity");
  assertMerge(["transition-property:opacity", "transition:none"], "transition:none");
  assertMerge(["transition:none", "transition-duration:300"], "transition:none transition-duration:300");
  assertMerge(["transition-duration:300", "transition:none"], "transition:none");
  assertMerge(["transition:none", "transition-timing:linear"], "transition:none transition-timing:linear");
  assertMerge(["transition-timing:linear", "transition:none"], "transition:none");
  assertMerge(["transition:none", "transition-delay:100"], "transition:none transition-delay:100");
  assertMerge(["transition-delay:100", "transition:none"], "transition:none");
  assertMerge(["transition:none!", "transition-duration:300"], "transition:none!");
  assertMerge(["transition-duration:300", "transition:none!"], "transition:none!");
  assertMerge(["transition:none@hover", "transition-duration:300"], "transition:none@hover transition-duration:300");
  assertMerge(["transition-duration:300@hover", "transition:none@hover"], "transition:none@hover");
});

describe("transition-behavior", () => {
  assertRule("transition-behavior:normal", ".transition-behavior\\:normal{transition-behavior:normal;}");
  assertRule("transition-behavior:allow-discrete", ".transition-behavior\\:allow-discrete{transition-behavior:allow-discrete;}");
  assertRule("transition-behavior:discrete", "");
  assertRule("transition-behavior:inherit", ".transition-behavior\\:inherit{transition-behavior:inherit;}");
  assertRule("transition-behavior:[normal,_allow-discrete]", ".transition-behavior\\:\\[normal\\,_allow-discrete\\]{transition-behavior:normal, allow-discrete;}");
  assertRule("transition-behavior:[normal,_foo]", ".transition-behavior\\:\\[normal\\,_foo\\]{transition-behavior:normal, foo;}");
  assertRule("transition-behavior:$behavior", ".transition-behavior\\:\\$behavior{transition-behavior:var(--behavior);}");
});

describe("transition-property", () => {
  assertRule("transition-property:none", ".transition-property\\:none{transition-property:none;}");
  assertRule("transition-property:all", ".transition-property\\:all{transition-property:all;}");
  assertRule("transition-property:colors", ".transition-property\\:colors{transition-property:color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;}");
  assertRule("transition-property:opacity", ".transition-property\\:opacity{transition-property:opacity;}");
  assertRule("transition-property:shadow", ".transition-property\\:shadow{transition-property:box-shadow;}");
  assertRule("transition-property:transform", ".transition-property\\:transform{transition-property:transform, translate, scale, rotate;}");
  assertRule("transition-property:full", "");
  assertRule("transition-property:[width,height]", ".transition-property\\:\\[width\\,height\\]{transition-property:width,height;}");
  assertRule("transition-property:[width]", ".transition-property\\:\\[width\\]{transition-property:width;}");
  assertRule("transition-property:[width,_height]", ".transition-property\\:\\[width\\,_height\\]{transition-property:width, height;}");
  assertRule("transition-property:[width,_foo()]", ".transition-property\\:\\[width\\,_foo\\(\\)\\]{transition-property:width, foo();}");
  assertRule("transition-property:$x", ".transition-property\\:\\$x{transition-property:var(--x);}");
  assertRule("transition-property:inherit", ".transition-property\\:inherit{transition-property:inherit;}");
  assertRule("transition-property:width", "");
  assertRule("transition-property:constructor", "");
  assertRule("property:transform", "");

  assertMerge(["transition-property:opacity", "transition-property:transform"], "transition-property:transform");
});

describe("transition-duration", () => {
  assertRule("transition-duration:150", ".transition-duration\\:150{transition-duration:150ms;}");
  assertRule("transition-duration:300ms", ".transition-duration\\:300ms{transition-duration:300ms;}");
  assertRule("transition-duration:0", ".transition-duration\\:0{transition-duration:0s;}");
  assertRule("transition-duration:-1", "");
  assertRule("transition-duration:-100ms", "");
  assertRule("transition-duration:1..2s", "");
  assertRule("transition-duration:[-1s]", "");
  assertRule("transition-duration:[1s,-2s]", "");
  assertRule("transition-duration:[2s]", ".transition-duration\\:\\[2s\\]{transition-duration:2s;}");
  assertRule("transition-duration:[1s,_2s]", ".transition-duration\\:\\[1s\\,_2s\\]{transition-duration:1s, 2s;}");
  assertRule("transition-duration:[foo]", "");
  assertRule("transition-duration:[1s,_foo]", "");
  assertRule("transition-duration:$x", ".transition-duration\\:\\$x{transition-duration:var(--x);}");
  assertRule("transition-duration:inherit", ".transition-duration\\:inherit{transition-duration:inherit;}");
  assertRule("transition-duration:foo", "");
  assertRule("duration:150", "");

  assertMerge(["transition-duration:150", "transition-duration:300"], "transition-duration:300");
});

describe("transition-delay", () => {
  assertRule("transition-delay:100", ".transition-delay\\:100{transition-delay:100ms;}");
  assertRule("transition-delay:0", ".transition-delay\\:0{transition-delay:0s;}");
  assertRule("transition-delay:-100", ".transition-delay\\:-100{transition-delay:-100ms;}");
  assertRule("transition-delay:[0.5s]", ".transition-delay\\:\\[0\\.5s\\]{transition-delay:0.5s;}");
  assertRule("transition-delay:[200ms]", ".transition-delay\\:\\[200ms\\]{transition-delay:200ms;}");
  assertRule("transition-delay:[-100ms,_200ms]", ".transition-delay\\:\\[-100ms\\,_200ms\\]{transition-delay:-100ms, 200ms;}");
  assertRule("transition-delay:[foo]", "");
  assertRule("transition-delay:$x", ".transition-delay\\:\\$x{transition-delay:var(--x);}");
  assertRule("transition-delay:inherit", ".transition-delay\\:inherit{transition-delay:inherit;}");
  assertRule("transition-delay:foo", "");
  assertRule("delay:100", "");

  assertMerge(["transition-delay:100", "transition-delay:200"], "transition-delay:200");
});

describe("transition-timing (transition-timing-function)", () => {
  assertRule("transition-timing:ease-in", ".transition-timing\\:ease-in{transition-timing-function:ease-in;}");
  assertRule("transition-timing:accelerate", ".transition-timing\\:accelerate{transition-timing-function:var(--timing-accelerate);}");
  assertRule("transition-timing:tooltip", ".transition-timing\\:tooltip{transition-timing-function:var(--timing-tooltip);}");
  assertRule("transition-timing:linear", ".transition-timing\\:linear{transition-timing-function:linear;}");
  assertRule("transition-timing:[linear(0)]", ".transition-timing\\:\\[linear\\(0\\)\\]{transition-timing-function:linear(0);}");
  assertRule("transition-timing:[linear(0_0%_100%)]", ".transition-timing\\:\\[linear\\(0_0\\%_100\\%\\)\\]{transition-timing-function:linear(0 0% 100%);}");
  assertRule("transition-timing:[linear(0,0)]", ".transition-timing\\:\\[linear\\(0\\,0\\)\\]{transition-timing-function:linear(0,0);}");
  assertRule("transition-timing:[linear(0,1)]", ".transition-timing\\:\\[linear\\(0\\,1\\)\\]{transition-timing-function:linear(0,1);}");
  assertMatched("transition-timing:[linear()]", []);
  assertMatched("transition-timing:[linear(0,)]", []);
  assertMatched("transition-timing:[linear(0%)]", []);
  assertRule("transition-timing:step-start", ".transition-timing\\:step-start{transition-timing-function:step-start;}");
  assertRule("transition-timing:[cubic-bezier(0.4,0,0.2,1)]", ".transition-timing\\:\\[cubic-bezier\\(0\\.4\\,0\\,0\\.2\\,1\\)\\]{transition-timing-function:cubic-bezier(0.4,0,0.2,1);}");
  assertRule("transition-timing:[linear(0,_0.5_50%,_1)]", ".transition-timing\\:\\[linear\\(0\\,_0\\.5_50\\%\\,_1\\)\\]{transition-timing-function:linear(0, 0.5 50%, 1);}");
  assertRule("transition-timing:[linear(0%_0,100%_1)]", ".transition-timing\\:\\[linear\\(0\\%_0\\,100\\%_1\\)\\]{transition-timing-function:linear(0% 0,100% 1);}");
  assertRule("transition-timing:[linear(0%_50%_0,100%_1)]", ".transition-timing\\:\\[linear\\(0\\%_50\\%_0\\,100\\%_1\\)\\]{transition-timing-function:linear(0% 50% 0,100% 1);}");
  assertRule("transition-timing:[st\\65ps(2)]", ".transition-timing\\:\\[st\\\\65ps\\(2\\)\\]{transition-timing-function:st\\65ps(2);}");
  assertRule("transition-timing:[cubic-b\\65zier(0,0,1,1)]", ".transition-timing\\:\\[cubic-b\\\\65zier\\(0\\,0\\,1\\,1\\)\\]{transition-timing-function:cubic-b\\65zier(0,0,1,1);}");
  assertRule("transition-timing:[steps(2/**/,/**/start)]", ".transition-timing\\:\\[steps\\(2\\/\\*\\*\\/\\,\\/\\*\\*\\/start\\)\\]{transition-timing-function:steps(2/**/,/**/start);}");
  assertRule("transition-timing:[cubic-bezier(0/**/,0,1,1)]", ".transition-timing\\:\\[cubic-bezier\\(0\\/\\*\\*\\/\\,0\\,1\\,1\\)\\]{transition-timing-function:cubic-bezier(0/**/,0,1,1);}");
  assertRule("transition-timing:[steps(2,var(--position))]", ".transition-timing\\:\\[steps\\(2\\,var\\(--position\\)\\)\\]{transition-timing-function:steps(2,var(--position));}");
  assertRule("transition-timing:[cubic-bezier(var(--points))]", ".transition-timing\\:\\[cubic-bezier\\(var\\(--points\\)\\)\\]{transition-timing-function:cubic-bezier(var(--points));}");
  assertRule("transition-timing:[steps(calc(0))]", ".transition-timing\\:\\[steps\\(calc\\(0\\)\\)\\]{transition-timing-function:steps(calc(0));}");
  assertRule("transition-timing:[steps(calc(1),jump-none)]", ".transition-timing\\:\\[steps\\(calc\\(1\\)\\,jump-none\\)\\]{transition-timing-function:steps(calc(1),jump-none);}");
  assertRule("transition-timing:[steps(calc(2px_/_1px))]", ".transition-timing\\:\\[steps\\(calc\\(2px_\\/_1px\\)\\)\\]{transition-timing-function:steps(calc(2px / 1px));}");
  assertRule("transition-timing:[cubic-bezier(calc(-1),0,calc(2),1)]", ".transition-timing\\:\\[cubic-bezier\\(calc\\(-1\\)\\,0\\,calc\\(2\\)\\,1\\)\\]{transition-timing-function:cubic-bezier(clamp(0,calc(-1),1),0,clamp(0,calc(2),1),1);}");
  assertRule("transition-timing:[cubic-bezier(0,-2,1,3)]", ".transition-timing\\:\\[cubic-bezier\\(0\\,-2\\,1\\,3\\)\\]{transition-timing-function:cubic-bezier(0,-2,1,3);}");
  assertMatched("transition-timing:[steps(2,)]", []);
  assertMatched("transition-timing:[steps(2,calc(1))]", []);
  assertMatched("transition-timing:[steps(calc(2%))]", []);
  assertMatched("transition-timing:[steps(1/**/0)]", []);
  assertMatched("transition-timing:[cubic-bezier(0,0,1.1,1)]", []);
  assertMatched("transition-timing:[cubic-bezier(0%,0,1,1)]", []);
  assertMatched("transition-timing:[cubic-bezier(0,0,1)]", []);
  assertMatched("transition-timing:[cubic-bezier(0,0,1,1,)]", []);
  assertMatched("transition-timing:[cubic-bezier(var(points))]", []);
  assertMatched("transition-timing:[cubic-bezier(var(--points,;))]", []);
  assertMatched("transition-timing:[steps(2,var(--position,!))]", []);
  assertRule("transition-timing:[steps(1.0,end)]", "");
  assertRule("transition-timing:[steps(1e0,end)]", "");
  assertRule("transition-timing:[foo]", "");
  assertRule("transition-timing:[cubic-bezier(2,0,0.2,1)]", "");
  assertRule("transition-timing:[steps(0,end)]", "");
  assertRule("transition-timing:[steps(1,jump-none)]", "");
  assertRule("transition-timing:$x", ".transition-timing\\:\\$x{transition-timing-function:var(--x);}");
  assertRule("transition-timing:inherit", ".transition-timing\\:inherit{transition-timing-function:inherit;}");
  assertRule("transition-timing:foo", "");
  assertRule("timing:linear", "");
  assertRule("transition-timing-function:linear", "");

  assertMerge(["transition-timing:ease-in", "transition-timing:linear"], "transition-timing:linear");
});

describe("view-transition-name", () => {
  assertRule("view-transition-name:none", ".view-transition-name\\:none{view-transition-name:none;}");
  assertRule("view-transition-name:auto", ".view-transition-name\\:auto{view-transition-name:auto;}");
  assertRule("view-transition-name:match-element", ".view-transition-name\\:match-element{view-transition-name:match-element;}");
  assertRule("view-transition-name:header", ".view-transition-name\\:header{view-transition-name:header;}");
  assertRule("view-transition-name:画面", ".view-transition-name\\:画面{view-transition-name:画面;}");
  assertRule("view-transition-name:[a]", ".view-transition-name\\:\\[a\\]{view-transition-name:a;}");
  assertRule("view-transition-name:[a_b]", "");
  assertRule("view-transition-name:[foo()]", "");
  assertRule("view-transition-name:$x", ".view-transition-name\\:\\$x{view-transition-name:var(--x);}");
  assertRule("view-transition-name:inherit", ".view-transition-name\\:inherit{view-transition-name:inherit;}");
  assertRule("view-transition-name:1header", "");
  assertRule("view-transition-name:header/card", "");
  assertRule("view-transition-name:DEFAULT", "");

  assertMerge(["view-transition-name:none", "view-transition-name:header"], "view-transition-name:header");
});

describe("view-transition-class / group / scope", () => {
  assertRule("view-transition-class:none", ".view-transition-class\\:none{view-transition-class:none;}");
  assertRule("view-transition-class:card", ".view-transition-class\\:card{view-transition-class:card;}");
  assertRule("view-transition-class:[card_featured]", ".view-transition-class\\:\\[card_featured\\]{view-transition-class:card featured;}");
  assertRule("view-transition-class:[card_1featured]", ".view-transition-class\\:\\[card_1featured\\]{view-transition-class:card 1featured;}");
  assertRule("view-transition-class:$class", ".view-transition-class\\:\\$class{view-transition-class:var(--class);}");
  assertRule("view-transition-class:inherit", ".view-transition-class\\:inherit{view-transition-class:inherit;}");
  assertRule("view-transition-class:1card", "");
  assertRule("view-transition-class:card/featured", "");
  assertRule("view-transition-class:default", "");
  assertRule("view-transition-class:Default", "");

  assertRule("view-transition-group:normal", ".view-transition-group\\:normal{view-transition-group:normal;}");
  assertRule("view-transition-group:contain", ".view-transition-group\\:contain{view-transition-group:contain;}");
  assertRule("view-transition-group:nearest", ".view-transition-group\\:nearest{view-transition-group:nearest;}");
  assertRule("view-transition-group:gallery", ".view-transition-group\\:gallery{view-transition-group:gallery;}");
  assertRule("view-transition-group:$group", ".view-transition-group\\:\\$group{view-transition-group:var(--group);}");
  assertRule("view-transition-group:[normal_contain]", "");
  assertRule("view-transition-group:[foo()]", "");
  assertRule("view-transition-group:inherit", ".view-transition-group\\:inherit{view-transition-group:inherit;}");
  assertRule("view-transition-group:1gallery", "");
  assertRule("view-transition-group:gallery/card", "");
  assertRule("view-transition-group:dEfAuLt", "");

  assertRule("view-transition-scope:none", ".view-transition-scope\\:none{view-transition-scope:none;}");
  assertRule("view-transition-scope:all", ".view-transition-scope\\:all{view-transition-scope:all;}");
  assertRule("view-transition-scope:$scope", ".view-transition-scope\\:\\$scope{view-transition-scope:var(--scope);}");
  assertRule("view-transition-scope:inherit", ".view-transition-scope\\:inherit{view-transition-scope:inherit;}");
  assertRule("view-transition-scope:local", "");
  assertRule("view-transition-scope:[none,_all]", ".view-transition-scope\\:\\[none\\,_all\\]{view-transition-scope:none, all;}");
  assertRule("view-transition-scope:[local]", ".view-transition-scope\\:\\[local\\]{view-transition-scope:local;}");

  assertMerge(["view-transition-class:none", "view-transition-class:card"], "view-transition-class:card");
  assertMerge(["view-transition-group:normal", "view-transition-group:contain"], "view-transition-group:contain");
  assertMerge(["view-transition-scope:none", "view-transition-scope:all"], "view-transition-scope:all");
});
