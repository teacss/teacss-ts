import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

const COMMON = "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke";
const DEFAULT = `${COMMON}, opacity, box-shadow, transform, translate, scale, rotate, filter, backdrop-filter`;
const T = (prop: string) => `transition-property:${prop};transition-timing-function:ease;transition-duration:150ms;`;

describe("transition", () => {
  assertRule("transition:full", `.transition\\:full{${T(DEFAULT)}}`);
  assertRule("transition", "");
  assertRule("transition:all", `.transition\\:all{${T("all")}}`);
  assertRule("transition:colors", `.transition\\:colors{${T(COMMON)}}`);
  assertRule("transition:opacity", `.transition\\:opacity{${T("opacity")}}`);
  assertRule("transition:shadow", `.transition\\:shadow{${T("box-shadow")}}`);
  assertRule("transition:transform", `.transition\\:transform{${T("transform, translate, scale, rotate")}}`);
  assertRule("transition:none", `.transition\\:none{${T("none")}}`);
  assertRule("transition:[width]", ".transition\\:\\[width\\]{transition:width;}");
  assertRule("transition:[opacity,transform]", ".transition\\:\\[opacity\\,transform\\]{transition:opacity,transform;}");
  assertRule("transition:$x", ".transition\\:\\$x{transition:var(--x);}");
  assertRule("transition:inherit", ".transition\\:inherit{transition:inherit;}");
  assertRule("transition:initial", ".transition\\:initial{transition:initial;}");
  assertRule("transition:revert", ".transition\\:revert{transition:revert;}");
  assertRule("transition:revert-layer", ".transition\\:revert-layer{transition:revert-layer;}");
  assertRule("transition:unset", ".transition\\:unset{transition:unset;}");
  assertRule("transition:foo", "");

  assertMerge(["transition:full", "transition-property:opacity"], "transition:full transition-property:opacity");
  assertMerge(["transition-property:opacity", "transition:full"], "transition:full");
  assertMerge(["transition:full", "transition-duration:300"], "transition:full transition-duration:300");
  assertMerge(["transition-duration:300", "transition:full"], "transition:full");
  assertMerge(["transition:full", "transition-timing:linear"], "transition:full transition-timing:linear");
  assertMerge(["transition-timing:linear", "transition:full"], "transition:full");
  assertMerge(["transition:all", "transition:colors"], "transition:colors");
  assertMerge(["transition:full", "transition-delay:100"], "transition:full transition-delay:100");
  assertMerge(["transition-delay:100", "transition:full"], "transition-delay:100 transition:full");
  assertMerge(["transition:full!", "transition-duration:300"], "transition:full!");
  assertMerge(["transition-duration:300", "transition:full!"], "transition:full!");
  assertMerge(["transition:full@hover", "transition-duration:300"], "transition:full@hover transition-duration:300");
  assertMerge(["transition-duration:300@hover", "transition:full@hover"], "transition:full@hover");
});

describe("transition-behavior", () => {
  assertRule("transition-behavior:normal", ".transition-behavior\\:normal{transition-behavior:normal;}");
  assertRule("transition-behavior:allow-discrete", ".transition-behavior\\:allow-discrete{transition-behavior:allow-discrete;}");
  assertRule("transition-behavior:discrete", "");
  assertRule("transition-behavior:inherit", ".transition-behavior\\:inherit{transition-behavior:inherit;}");
  assertRule("transition-behavior:initial", ".transition-behavior\\:initial{transition-behavior:initial;}");
  assertRule("transition-behavior:revert", ".transition-behavior\\:revert{transition-behavior:revert;}");
  assertRule("transition-behavior:revert-layer", ".transition-behavior\\:revert-layer{transition-behavior:revert-layer;}");
  assertRule("transition-behavior:unset", ".transition-behavior\\:unset{transition-behavior:unset;}");
  assertRule("transition-behavior:[normal,_allow-discrete]", ".transition-behavior\\:\\[normal\\,_allow-discrete\\]{transition-behavior:normal, allow-discrete;}");
  assertRule("transition-behavior:[normal,_foo]", "");
  assertRule("transition-behavior:$behavior", ".transition-behavior\\:\\$behavior{transition-behavior:var(--behavior);}");

  assertMerge(["transition-behavior:normal", "transition-behavior:[normal,_foo]"], "transition-behavior:normal transition-behavior:[normal,_foo]");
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
  assertRule("transition-property:[width,_foo()]", "");
  assertRule("transition-property:$x", ".transition-property\\:\\$x{transition-property:var(--x);}");
  assertRule("transition-property:inherit", ".transition-property\\:inherit{transition-property:inherit;}");
  assertRule("transition-property:initial", ".transition-property\\:initial{transition-property:initial;}");
  assertRule("transition-property:revert", ".transition-property\\:revert{transition-property:revert;}");
  assertRule("transition-property:revert-layer", ".transition-property\\:revert-layer{transition-property:revert-layer;}");
  assertRule("transition-property:unset", ".transition-property\\:unset{transition-property:unset;}");
  assertRule("transition-property:width", "");
  assertRule("property:transform", "");

  assertMerge(["transition-property:opacity", "transition-property:transform"], "transition-property:transform");
  assertMerge(["transition-property:opacity!", "transition-property:transform"], "transition-property:opacity!");
  assertMerge(["transition-property:opacity@hover", "transition-property:transform"], "transition-property:opacity@hover transition-property:transform");
  assertMerge(["transition-property:opacity@hover", "transition-property:transform@hover"], "transition-property:transform@hover");
  assertMerge(["transition-property:opacity", "transition-property:[width,_foo()]"], "transition-property:opacity transition-property:[width,_foo()]");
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
  assertMerge(["transition-duration:150!", "transition-duration:300"], "transition-duration:150!");
  assertMerge(["transition-duration:150@hover", "transition-duration:300"], "transition-duration:150@hover transition-duration:300");
  assertMerge(["transition-duration:150@hover", "transition-duration:300@hover"], "transition-duration:300@hover");
  assertMerge(["transition-duration:150", "transition-duration:[foo]"], "transition-duration:150 transition-duration:[foo]");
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
  assertMerge(["transition-delay:100!", "transition-delay:200"], "transition-delay:100!");
  assertMerge(["transition-delay:100@hover", "transition-delay:200"], "transition-delay:100@hover transition-delay:200");
  assertMerge(["transition-delay:100@hover", "transition-delay:200@hover"], "transition-delay:200@hover");
  assertMerge(["transition-delay:100", "transition-delay:[foo]"], "transition-delay:100 transition-delay:[foo]");
});

describe("transition-timing (transition-timing-function)", () => {
  assertRule("transition-timing:ease-in", ".transition-timing\\:ease-in{transition-timing-function:ease-in;}");
  assertRule("transition-timing:accelerate", ".transition-timing\\:accelerate{transition-timing-function:var(--timing-accelerate);}");
  assertRule("transition-timing:tooltip", ".transition-timing\\:tooltip{transition-timing-function:var(--timing-tooltip);}");
  assertRule("transition-timing:linear", ".transition-timing\\:linear{transition-timing-function:linear;}");
  assertRule("transition-timing:step-start", ".transition-timing\\:step-start{transition-timing-function:step-start;}");
  assertRule("transition-timing:[cubic-bezier(0.4,0,0.2,1)]", ".transition-timing\\:\\[cubic-bezier\\(0\\.4\\,0\\,0\\.2\\,1\\)\\]{transition-timing-function:cubic-bezier(0.4,0,0.2,1);}");
  assertRule("transition-timing:[linear(0,_0.5_50%,_1)]", ".transition-timing\\:\\[linear\\(0\\,_0\\.5_50\\%\\,_1\\)\\]{transition-timing-function:linear(0, 0.5 50%, 1);}");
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
  assertMerge(["transition-timing:ease-in!", "transition-timing:linear"], "transition-timing:ease-in!");
  assertMerge(["transition-timing:ease-in@hover", "transition-timing:linear"], "transition-timing:ease-in@hover transition-timing:linear");
  assertMerge(["transition-timing:ease-in@hover", "transition-timing:linear@hover"], "transition-timing:linear@hover");
  assertMerge(["transition-timing:linear", "transition-timing:[foo]"], "transition-timing:linear transition-timing:[foo]");
});

describe("view-transition-name", () => {
  assertRule("view-transition-name:none", ".view-transition-name\\:none{view-transition-name:none;}");
  assertRule("view-transition-name:auto", ".view-transition-name\\:auto{view-transition-name:auto;}");
  assertRule("view-transition-name:match-element", ".view-transition-name\\:match-element{view-transition-name:match-element;}");
  assertRule("view-transition-name:header", ".view-transition-name\\:header{view-transition-name:header;}");
  assertRule("view-transition-name:[a]", ".view-transition-name\\:\\[a\\]{view-transition-name:a;}");
  assertRule("view-transition-name:[a_b]", "");
  assertRule("view-transition-name:[foo()]", "");
  assertRule("view-transition-name:$x", ".view-transition-name\\:\\$x{view-transition-name:var(--x);}");
  assertRule("view-transition-name:inherit", ".view-transition-name\\:inherit{view-transition-name:inherit;}");
  assertRule("view-transition-name:initial", ".view-transition-name\\:initial{view-transition-name:initial;}");
  assertRule("view-transition-name:revert", ".view-transition-name\\:revert{view-transition-name:revert;}");
  assertRule("view-transition-name:revert-layer", ".view-transition-name\\:revert-layer{view-transition-name:revert-layer;}");
  assertRule("view-transition-name:unset", ".view-transition-name\\:unset{view-transition-name:unset;}");
  assertRule("view-transition-name:1header", "");
  assertRule("view-transition-name:header/card", "");
  assertRule("view-transition-name:DEFAULT", "");

  assertMerge(["view-transition-name:none", "view-transition-name:header"], "view-transition-name:header");
});

describe("view-transition-class / group / scope", () => {
  assertRule("view-transition-class:none", ".view-transition-class\\:none{view-transition-class:none;}");
  assertRule("view-transition-class:card", ".view-transition-class\\:card{view-transition-class:card;}");
  assertRule("view-transition-class:[card_featured]", ".view-transition-class\\:\\[card_featured\\]{view-transition-class:card featured;}");
  assertRule("view-transition-class:[card_1featured]", "");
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
  assertRule("view-transition-scope:[none,_all]", "");
  assertRule("view-transition-scope:[local]", "");

  assertMerge(["view-transition-class:none", "view-transition-class:card"], "view-transition-class:card");
  assertMerge(["view-transition-group:normal", "view-transition-group:contain"], "view-transition-group:contain");
  assertMerge(["view-transition-scope:none", "view-transition-scope:all"], "view-transition-scope:all");
  assertMerge(["view-transition-name:none", "view-transition-name:[a_b]"], "view-transition-name:none view-transition-name:[a_b]");
  assertMerge(["view-transition-class:none", "view-transition-class:[card_1featured]"], "view-transition-class:none view-transition-class:[card_1featured]");
  assertMerge(["view-transition-group:normal", "view-transition-group:[foo()]"], "view-transition-group:normal view-transition-group:[foo()]");
  assertMerge(["view-transition-scope:none", "view-transition-scope:[local]"], "view-transition-scope:none view-transition-scope:[local]");
});
