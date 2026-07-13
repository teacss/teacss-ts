import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

describe("animation (named theme animations, on-demand @keyframes)", () => {
  assertRule("animation:spin", "@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.animation\\:spin{animation:spin 1s infinite;}");

  assertRule("animation:ping", "@keyframes ping{0%{transform:scale(1);opacity:1}75%,100%{transform:scale(2);opacity:0}}.animation\\:ping{animation:ping 1s cubic-bezier(0,0,.2,1) infinite;}");

  assertRule(
    "animation:bounce-alt",
    "@keyframes bounce-alt{from,20%,53%,80%,to{animation-timing-function:cubic-bezier(0.215,0.61,0.355,1);transform:translate3d(0,0,0)}40%,43%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-30px,0)}70%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-15px,0)}90%{transform:translate3d(0,-4px,0)}}.animation\\:bounce-alt{animation:bounce-alt 1s infinite;transform-origin:center bottom;}",
  );

  assertRule("animation:flash", "@keyframes flash{from,50%,to{opacity:1}25%,75%{opacity:0}}.animation\\:flash{animation:flash 1s;}");

  assertRule("animation:skeleton", "@keyframes skeleton{from{background-color:var(--color-gray-200)}to{background-color:var(--color-gray-300)}}.animation\\:skeleton{animation:skeleton 1000ms ease-in-out infinite alternate-reverse;}");

  assertRule("animation:none", ".animation\\:none{animation:none;}");

  assertRule("animation:bogus", "");

  assertRule("animation:[spin_1s_linear_infinite]", ".animation\\:\\[spin_1s_linear_infinite\\]{animation:spin 1s linear infinite;}");
  assertRule("animation:[spin,pulse]", ".animation\\:\\[spin\\,pulse\\]{animation:spin,pulse;}");
  assertRule("animation:[spin_1s_linear,pulse_2s]", ".animation\\:\\[spin_1s_linear\\,pulse_2s\\]{animation:spin 1s linear,pulse 2s;}");
  assertRule("animation:$x", ".animation\\:\\$x{animation:var(--x);}");
  assertRule(
    ["animation:spin", "animation-direction:reverse", "animation-fill:both", "animation-play:paused", "animation-composition:add"],
    "@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.animation\\:spin{animation:spin 1s infinite;}.animation-direction\\:reverse{animation-direction:reverse;}.animation-fill\\:both{animation-fill-mode:both;}.animation-play\\:paused{animation-play-state:paused;}.animation-composition\\:add{animation-composition:add;}",
  );

  assertMerge(["animation:none", "animation-name:spin"], "animation:none animation-name:spin");
  assertMerge(["animation-name:spin", "animation:none"], "animation:none");
  assertMerge(["animation:none", "animation-duration:300"], "animation:none animation-duration:300");
  assertMerge(["animation-duration:300", "animation:none"], "animation:none");
  assertMerge(["animation:none", "animation-timing:linear"], "animation:none animation-timing:linear");
  assertMerge(["animation-timing:linear", "animation:none"], "animation:none");
  assertMerge(["animation:none", "animation-fill:both"], "animation:none animation-fill:both");
  assertMerge(["animation-fill:both", "animation:none"], "animation:none");
  assertMerge(["animation-composition:add", "animation:spin"], "animation:spin");
  assertMerge(["animation:spin", "animation-composition:add"], "animation:spin animation-composition:add");
  assertMerge(["animation:none", "animation:[spin_1s_linear]"], "animation:[spin_1s_linear]");
  assertMerge(["animation:none!", "animation-duration:300"], "animation:none!");
  assertMerge(["animation-duration:300", "animation:none!"], "animation:none!");
  assertMerge(["animation:none@hover", "animation-duration:300"], "animation:none@hover animation-duration:300");
  assertMerge(["animation-duration:300@hover", "animation:none@hover"], "animation:none@hover");
});

describe("keyframes:<name> (standalone @keyframes, on-demand)", () => {
  assertRule("keyframes:spin", "@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}");
  assertRule("keyframes:flash", "@keyframes flash{from,50%,to{opacity:1}25%,75%{opacity:0}}");
  assertRule("keyframes:skeleton", "@keyframes skeleton{from{background-color:var(--color-gray-200)}to{background-color:var(--color-gray-300)}}");
  assertRule("keyframes:bogus", "");

  it("accepts a custom keyframe body with surrounding whitespace", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      theme: { animation: { keyframes: { probe: "  {from{opacity:0}to{opacity:1}}  " } } },
    });
    const css = (await generator.generate("keyframes:probe", { minify: true, preflights: false })).css;

    expect(css).toEqual("@keyframes probe{from{opacity:0}to{opacity:1}}");
  });
});

describe("animation-name", () => {
  assertRule("animation-name:spin", ".animation-name\\:spin{animation-name:spin;}");
  assertRule("animation-name:none", ".animation-name\\:none{animation-name:none;}");
  assertRule("animation-name:[a,b]", ".animation-name\\:\\[a\\,b\\]{animation-name:a,b;}");
  assertRule("animation-name:[spin,_pulse]", ".animation-name\\:\\[spin\\,_pulse\\]{animation-name:spin, pulse;}");
  assertRule("animation-name:[spin,_foo()]", "");
  assertRule("animation-name:$x", ".animation-name\\:\\$x{animation-name:var(--x);}");
  assertRule("animation-name:$x|spin", ".animation-name\\:\\$x\\|spin{animation-name:var(--x, spin);}");
  assertRule("animation-name:$x,spin", "");
  assertRule("animation-name:1spin", "");
  assertRule("animation-name:spin/flash", "");
  assertRule("animation-name:default", "");
  assertRule("animation-name:DEFAULT", "");

  assertMerge(["animation-name:spin", "animation-name:none"], "animation-name:none");
  assertMerge(["animation-name:spin!", "animation-name:none"], "animation-name:spin!");
  assertMerge(["animation-name:spin@hover", "animation-name:none"], "animation-name:spin@hover animation-name:none");
  assertMerge(["animation-name:spin@hover", "animation-name:none@hover"], "animation-name:none@hover");
  assertMerge(["animation-name:spin", "animation-name:[spin,_foo()]"], "animation-name:spin animation-name:[spin,_foo()]");
});

describe("animation-duration", () => {
  assertRule("animation-duration:1s", ".animation-duration\\:1s{animation-duration:1s;}");
  assertRule("animation-duration:150", ".animation-duration\\:150{animation-duration:150ms;}");
  assertRule("animation-duration:0", ".animation-duration\\:0{animation-duration:0s;}");
  assertRule("animation-duration:auto", ".animation-duration\\:auto{animation-duration:auto;}");
  assertRule("animation-duration:-1", "");
  assertRule("animation-duration:-100ms", "");
  assertRule("animation-duration:[-1s]", "");
  assertRule("animation-duration:[-1e3ms]", "");
  assertRule("animation-duration:[1s,-2s]", "");
  assertRule("animation-duration:1..2s", "");
  assertRule("animation-duration:[2000ms]", ".animation-duration\\:\\[2000ms\\]{animation-duration:2000ms;}");
  assertRule("animation-duration:[auto,_1s]", ".animation-duration\\:\\[auto\\,_1s\\]{animation-duration:auto, 1s;}");
  assertRule("animation-duration:[foo]", "");
  assertRule("animation-duration:$x", ".animation-duration\\:\\$x{animation-duration:var(--x);}");
  assertRule("animation-duration:inherit", ".animation-duration\\:inherit{animation-duration:inherit;}");
  assertRule("animation-duration:foo", "");

  assertMerge(["animation-duration:150", "animation-duration:300"], "animation-duration:300");
  assertMerge(["animation-duration:150!", "animation-duration:300"], "animation-duration:150!");
  assertMerge(["animation-duration:150@hover", "animation-duration:300"], "animation-duration:150@hover animation-duration:300");
  assertMerge(["animation-duration:150@hover", "animation-duration:300@hover"], "animation-duration:300@hover");
  assertMerge(["animation-duration:150", "animation-duration:[foo]"], "animation-duration:150 animation-duration:[foo]");
});

describe("animation-delay", () => {
  assertRule("animation-delay:100", ".animation-delay\\:100{animation-delay:100ms;}");
  assertRule("animation-delay:-100", ".animation-delay\\:-100{animation-delay:-100ms;}");
  assertRule("animation-delay:[0.5s]", ".animation-delay\\:\\[0\\.5s\\]{animation-delay:0.5s;}");
  assertRule("animation-delay:[foo]", "");
  assertRule("animation-delay:$x", ".animation-delay\\:\\$x{animation-delay:var(--x);}");
  assertRule("animation-delay:inherit", ".animation-delay\\:inherit{animation-delay:inherit;}");
  assertRule("animation-delay:none", "");

  assertMerge(["animation-delay:100", "animation-delay:200"], "animation-delay:200");
  assertMerge(["animation-delay:100!", "animation-delay:200"], "animation-delay:100!");
  assertMerge(["animation-delay:100@hover", "animation-delay:200"], "animation-delay:100@hover animation-delay:200");
  assertMerge(["animation-delay:100@hover", "animation-delay:200@hover"], "animation-delay:200@hover");
  assertMerge(["animation-delay:100", "animation-delay:[foo]"], "animation-delay:100 animation-delay:[foo]");
});

describe("animation-timing-function (animation-timing)", () => {
  assertRule("animation-timing:ease-in", ".animation-timing\\:ease-in{animation-timing-function:ease-in;}");
  assertRule("animation-timing:accelerate", ".animation-timing\\:accelerate{animation-timing-function:var(--timing-accelerate);}");
  assertRule("animation-timing:tooltip", ".animation-timing\\:tooltip{animation-timing-function:var(--timing-tooltip);}");
  assertRule("animation-timing-function:ease-in", "");
  assertRule("animation-timing:linear", ".animation-timing\\:linear{animation-timing-function:linear;}");
  assertRule("animation-timing:step-start", ".animation-timing\\:step-start{animation-timing-function:step-start;}");
  assertRule("animation-timing:[ease-in-out]", ".animation-timing\\:\\[ease-in-out\\]{animation-timing-function:ease-in-out;}");
  assertRule("animation-timing:[steps(4,end)]", ".animation-timing\\:\\[steps\\(4\\,end\\)\\]{animation-timing-function:steps(4,end);}");
  assertRule("animation-timing:[foo]", "");
  assertRule("animation-timing:$x", ".animation-timing\\:\\$x{animation-timing-function:var(--x);}");
  assertRule("animation-timing:inherit", ".animation-timing\\:inherit{animation-timing-function:inherit;}");
  assertRule("animation-timing:foo", "");

  assertMerge(["animation-timing:ease-in", "animation-timing:linear"], "animation-timing:linear");
  assertMerge(["animation-timing:ease-in!", "animation-timing:linear"], "animation-timing:ease-in!");
  assertMerge(["animation-timing:ease-in@hover", "animation-timing:linear"], "animation-timing:ease-in@hover animation-timing:linear");
  assertMerge(["animation-timing:ease-in@hover", "animation-timing:linear@hover"], "animation-timing:linear@hover");
  assertMerge(["animation-timing:linear", "animation-timing:[foo]"], "animation-timing:linear animation-timing:[foo]");
});

describe("animation-iteration-count (animation-iteration)", () => {
  assertRule("animation-iteration:3", ".animation-iteration\\:3{animation-iteration-count:3;}");
  assertRule("animation-iteration:2.5", ".animation-iteration\\:2\\.5{animation-iteration-count:2.5;}");
  assertRule("animation-iteration:infinite", ".animation-iteration\\:infinite{animation-iteration-count:infinite;}");
  assertRule("animation-iteration:-1", "");
  assertRule("animation-iteration:[-1]", "");
  assertRule("animation-iteration:[-1e3]", "");
  assertRule("animation-iteration:[1,-2]", "");
  assertRule("animation-iteration:[3]", ".animation-iteration\\:\\[3\\]{animation-iteration-count:3;}");
  assertRule("animation-iteration:$x", ".animation-iteration\\:\\$x{animation-iteration-count:var(--x);}");
  assertRule("animation-iteration:inherit", ".animation-iteration\\:inherit{animation-iteration-count:inherit;}");
  assertRule("animation-iteration:foo", "");
  assertRule("animation-iteration:[foo]", "");
  assertRule("animation-count:3", "");
  assertRule("animation-iteration-count:infinite", "");

  assertMerge(["animation-iteration:1", "animation-iteration:3"], "animation-iteration:3");
  assertMerge(["animation-iteration:1!", "animation-iteration:3"], "animation-iteration:1!");
  assertMerge(["animation-iteration:1@hover", "animation-iteration:3"], "animation-iteration:1@hover animation-iteration:3");
  assertMerge(["animation-iteration:1@hover", "animation-iteration:3@hover"], "animation-iteration:3@hover");
  assertMerge(["animation-iteration:1", "animation-iteration:[foo]"], "animation-iteration:1 animation-iteration:[foo]");
});

describe("animation-direction", () => {
  assertRule("animation-direction:normal", ".animation-direction\\:normal{animation-direction:normal;}");
  assertRule("animation-direction:reverse", ".animation-direction\\:reverse{animation-direction:reverse;}");
  assertRule("animation-direction:alternate", ".animation-direction\\:alternate{animation-direction:alternate;}");
  assertRule("animation-direction:alternate-reverse", ".animation-direction\\:alternate-reverse{animation-direction:alternate-reverse;}");
  assertRule("animation-direction:inherit", ".animation-direction\\:inherit{animation-direction:inherit;}");
  assertRule("animation-direction:initial", ".animation-direction\\:initial{animation-direction:initial;}");
  assertRule("animation-direction:[normal,_reverse]", ".animation-direction\\:\\[normal\\,_reverse\\]{animation-direction:normal, reverse;}");
  assertRule("animation-direction:$direction", ".animation-direction\\:\\$direction{animation-direction:var(--direction);}");
  assertRule("animation-direction:foo", "");
  assertRule("animation-direction:[normal,_foo]", "");

  assertMerge(["animation-direction:normal", "animation-direction:reverse"], "animation-direction:reverse");
  assertMerge(["animation-direction:normal!", "animation-direction:reverse"], "animation-direction:normal!");
  assertMerge(["animation-direction:normal@hover", "animation-direction:reverse"], "animation-direction:normal@hover animation-direction:reverse");
  assertMerge(["animation-direction:normal@hover", "animation-direction:reverse@hover"], "animation-direction:reverse@hover");
  assertMerge(["animation-direction:normal", "animation-direction:[normal,_foo]"], "animation-direction:normal animation-direction:[normal,_foo]");
});

describe("animation-fill-mode (animation-fill)", () => {
  assertRule("animation-fill:none", ".animation-fill\\:none{animation-fill-mode:none;}");
  assertRule("animation-fill:forwards", ".animation-fill\\:forwards{animation-fill-mode:forwards;}");
  assertRule("animation-fill:backwards", ".animation-fill\\:backwards{animation-fill-mode:backwards;}");
  assertRule("animation-fill:both", ".animation-fill\\:both{animation-fill-mode:both;}");
  assertRule("animation-fill:inherit", ".animation-fill\\:inherit{animation-fill-mode:inherit;}");
  assertRule("animation-fill:[none,_both]", ".animation-fill\\:\\[none\\,_both\\]{animation-fill-mode:none, both;}");
  assertRule("animation-fill:$fillMode", ".animation-fill\\:\\$fillMode{animation-fill-mode:var(--fillMode);}");
  assertRule("animation-fill:foo", "");
  assertRule("animation-fill:[none,_foo]", "");
  assertRule("animation-fill-mode:both", "");

  assertMerge(["animation-fill:none", "animation-fill:both"], "animation-fill:both");
  assertMerge(["animation-fill:none!", "animation-fill:both"], "animation-fill:none!");
  assertMerge(["animation-fill:none@hover", "animation-fill:both"], "animation-fill:none@hover animation-fill:both");
  assertMerge(["animation-fill:none@hover", "animation-fill:both@hover"], "animation-fill:both@hover");
  assertMerge(["animation-fill:none", "animation-fill:[none,_foo]"], "animation-fill:none animation-fill:[none,_foo]");
});

describe("animation-play-state (animation-play)", () => {
  assertRule("animation-play:paused", ".animation-play\\:paused{animation-play-state:paused;}");
  assertRule("animation-play:running", ".animation-play\\:running{animation-play-state:running;}");
  assertRule("animation-play:inherit", ".animation-play\\:inherit{animation-play-state:inherit;}");
  assertRule("animation-play:[running,_paused]", ".animation-play\\:\\[running\\,_paused\\]{animation-play-state:running, paused;}");
  assertRule("animation-play:$playState", ".animation-play\\:\\$playState{animation-play-state:var(--playState);}");
  assertRule("animation-play:foo", "");
  assertRule("animation-play:[running,_foo]", "");
  assertRule("animation-play-state:paused", "");

  assertMerge(["animation-play:running", "animation-play:paused"], "animation-play:paused");
  assertMerge(["animation-play:running!", "animation-play:paused"], "animation-play:running!");
  assertMerge(["animation-play:running@hover", "animation-play:paused"], "animation-play:running@hover animation-play:paused");
  assertMerge(["animation-play:running@hover", "animation-play:paused@hover"], "animation-play:paused@hover");
  assertMerge(["animation-play:running", "animation-play:[running,_foo]"], "animation-play:running animation-play:[running,_foo]");
});

describe("scroll-driven animation props", () => {
  assertRule("animation-composition:replace", ".animation-composition\\:replace{animation-composition:replace;}");
  assertRule("animation-composition:accumulate", ".animation-composition\\:accumulate{animation-composition:accumulate;}");
  assertRule("animation-composition:foo", "");
  assertRule("animation-composition:[replace,_foo]", "");
  assertRule("animation-timeline:auto", ".animation-timeline\\:auto{animation-timeline:auto;}");
  assertRule("animation-timeline:none", ".animation-timeline\\:none{animation-timeline:none;}");
  assertRule("animation-timeline:--t", ".animation-timeline\\:--t{animation-timeline:--t;}");
  assertRule("animation-timeline:foo", "");
  assertRule("animation-timeline:[scroll()]", ".animation-timeline\\:\\[scroll\\(\\)\\]{animation-timeline:scroll();}");
  assertRule("animation-timeline:[auto,_--t,_scroll()]", ".animation-timeline\\:\\[auto\\,_--t\\,_scroll\\(\\)\\]{animation-timeline:auto, --t, scroll();}");
  assertRule("animation-timeline:[foo]", "");
  assertRule("animation-range:normal", ".animation-range\\:normal{animation-range:normal;}");
  assertRule("animation-range:cover", ".animation-range\\:cover{animation-range:cover;}");
  assertRule("animation-range:contain", ".animation-range\\:contain{animation-range:contain;}");
  assertRule("animation-range:entry", ".animation-range\\:entry{animation-range:entry;}");
  assertRule("animation-range:exit", ".animation-range\\:exit{animation-range:exit;}");
  assertRule("animation-range:entry-crossing", ".animation-range\\:entry-crossing{animation-range:entry-crossing;}");
  assertRule("animation-range:exit-crossing", ".animation-range\\:exit-crossing{animation-range:exit-crossing;}");
  assertRule("animation-range:scroll", ".animation-range\\:scroll{animation-range:scroll;}");
  assertRule("animation-range:foo", "");
  assertRule("animation-range-start:entry", ".animation-range-start\\:entry{animation-range-start:entry;}");
  assertRule("animation-range-start:10%", ".animation-range-start\\:10\\%{animation-range-start:10%;}");
  assertRule("animation-range-start:2rem", ".animation-range-start\\:2rem{animation-range-start:2rem;}");
  assertRule("animation-range-start:1rcap", ".animation-range-start\\:1rcap{animation-range-start:1rcap;}");
  assertRule("animation-range-start:foo", "");
  assertRule("animation-range-end:exit", ".animation-range-end\\:exit{animation-range-end:exit;}");
  assertRule("animation-range-end:90%", ".animation-range-end\\:90\\%{animation-range-end:90%;}");
  assertRule("animation-range-end:foo", "");
  assertRule("animation-range:[entry_exit]", ".animation-range\\:\\[entry_exit\\]{animation-range:entry exit;}");
  assertRule("animation-range:[entry_10%_exit_90%]", ".animation-range\\:\\[entry_10\\%_exit_90\\%\\]{animation-range:entry 10% exit 90%;}");
  assertRule("animation-range:[entry_foo]", "");
  assertRule("animation-range-start:[cover]", ".animation-range-start\\:\\[cover\\]{animation-range-start:cover;}");
  assertRule("animation-range-start:[entry_foo]", "");
  assertRule("animation-range-end:[100%]", ".animation-range-end\\:\\[100\\%\\]{animation-range-end:100%;}");

  assertMerge(["animation-range:normal", "animation-range-start:[entry_10%]"], "animation-range:normal animation-range-start:[entry_10%]");
  assertMerge(["animation-range-start:[entry_10%]", "animation-range:normal"], "animation-range:normal");
  assertMerge(["animation-range:normal", "animation-range-end:[exit_90%]"], "animation-range:normal animation-range-end:[exit_90%]");
  assertMerge(["animation-range-end:[exit_90%]", "animation-range:normal"], "animation-range:normal");
  assertMerge(["animation-range:normal", "animation-range:[entry_exit]"], "animation-range:[entry_exit]");
  assertMerge(["animation-range-start:[cover]", "animation-range-start:[entry_10%]"], "animation-range-start:[entry_10%]");
  assertMerge(["animation-range-end:[100%]", "animation-range-end:[exit_90%]"], "animation-range-end:[exit_90%]");
  assertMerge(["animation-range:normal!", "animation-range-start:[entry_10%]"], "animation-range:normal!");
  assertMerge(["animation-range-start:[entry_10%]", "animation-range:normal!"], "animation-range:normal!");
  assertMerge(["animation-range:normal@hover", "animation-range-start:[entry_10%]"], "animation-range:normal@hover animation-range-start:[entry_10%]");
  assertMerge(["animation-range-start:[entry_10%]@hover", "animation-range:normal@hover"], "animation-range:normal@hover");
  assertMerge(["animation-composition:replace", "animation-composition:[replace,_foo]"], "animation-composition:replace animation-composition:[replace,_foo]");
  assertMerge(["animation-timeline:auto", "animation-timeline:[foo]"], "animation-timeline:auto animation-timeline:[foo]");
  assertMerge(["animation-range:[entry_exit]", "animation-range:[entry_foo]"], "animation-range:[entry_exit] animation-range:[entry_foo]");
  assertMerge(["animation-range-start:[cover]", "animation-range-start:[entry_foo]"], "animation-range-start:[cover] animation-range-start:[entry_foo]");
});
