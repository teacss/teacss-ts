import { describe, expect, it } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator, type DynamicMatcher, type RuleContext, symbols } from "@teacss/core";
import { assertMatched, assertMerge, assertRule, testerPromise } from "../../tests/testers";
import { presetStandard } from "../index";
import type { Theme } from "../types";
import { animations } from "./animations";

describe("animation (named theme animations, on-demand @keyframes)", () => {
  it.each([
    ["linear", '"linear"'],
    ["reverse", '"reverse"'],
    ["paused", '"paused"'],
    ["infinite", '"infinite"'],
    [String.raw`l\69near`, '"linear"'],
    [String.raw`some\"name`, String.raw`"some\"name"`],
    [String.raw`some\\name`, String.raw`"some\\name"`],
    [String.raw`some\a name`, String.raw`"some\a name"`],
  ])("quotes the decoded keyframes name %s in the shorthand", async (name, serialized) => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      theme: { animation: { keyframes: { [name]: "from{opacity:0}to{opacity:1}" } } },
    });
    const css = (await generator.generate([`animation:${name}`], { minify: true, preflights: false })).css;
    expect(css).toContain(`@keyframes ${name}{from{opacity:0}to{opacity:1}}`);
    expect(css).toContain(`animation:${serialized} 1s;`);
  });

  it.each([0, "0"])("keeps an explicit zero iteration count: %s", async (iterations) => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      theme: { animation: { keyframes: { zero: "from{opacity:0}to{opacity:1}" }, iterations: { zero: iterations } } },
    });
    const css = (await generator.generate("animation:zero", { minify: true, preflights: false })).css;
    expect(css).toContain('animation:"zero" 1s 0;');
  });

  it("rejects escaped spellings of the reserved none name", async () => {
    const name = String.raw`n\6fne`;
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      theme: { animation: { keyframes: { [name]: "from{opacity:0}to{opacity:1}" } } },
    });
    const css = (await generator.generate([`animation:${name}`, `animation-name:${name}`], { minify: true, preflights: false })).css;
    expect(css).toEqual("");
  });

  assertRule("animation:spin", '@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.animation\\:spin{animation:"spin" 1s linear infinite;}');

  assertRule("animation:spinner", '@keyframes spinner{from{opacity:1}to{opacity:0.25}}.animation\\:spinner{animation:"spinner" 800ms linear infinite;}');

  assertRule("animation:ping", '@keyframes ping{0%{transform:scale(1);opacity:1}75%,100%{transform:scale(2);opacity:0}}.animation\\:ping{animation:"ping" 1s cubic-bezier(0,0,.2,1) infinite;}');

  assertRule(
    "animation:bounce-alt",
    '@keyframes bounce-alt{from,20%,53%,80%,to{animation-timing-function:cubic-bezier(0.215,0.61,0.355,1);transform:translate3d(0,0,0)}40%,43%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-30px,0)}70%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-15px,0)}90%{transform:translate3d(0,-4px,0)}}.animation\\:bounce-alt{animation:"bounce-alt" 1s infinite;}',
  );

  assertRule("animation:flash", '@keyframes flash{from,50%,to{opacity:1}25%,75%{opacity:0}}.animation\\:flash{animation:"flash" 1s;}');

  assertRule("animation:skeleton", '@keyframes skeleton{from{background-color:var(--color-neutral-200)}to{background-color:var(--color-neutral-300)}}.animation\\:skeleton{animation:"skeleton" 1000ms ease-in-out infinite alternate-reverse;}');

  assertRule("animation:rotate-out-up-right", '@keyframes rotate-out-up-right{from{transform-origin:right bottom;opacity:1}to{transform-origin:right bottom;transform:rotate3d(0,0,1,90deg);opacity:0}}.animation\\:rotate-out-up-right{animation:"rotate-out-up-right" 1s;}');

  assertRule("animation:back-in-right", '@keyframes back-in-right{0%{opacity:0.7;transform:translateX(2000px) scale(0.7)}80%{opacity:0.7;transform:translateX(0px) scale(0.7)}100%{opacity:1;transform:scale(1)}}.animation\\:back-in-right{animation:"back-in-right" 1s;}');

  assertRule("animation:back-out-right", '@keyframes back-out-right{0%{opacity:1;transform:scale(1)}80%{opacity:0.7;transform:translateX(0px) scale(0.7)}100%{opacity:0.7;transform:translateX(2000px) scale(0.7)}}.animation\\:back-out-right{animation:"back-out-right" 1s;}');

  assertRule("animation:back-out-left", '@keyframes back-out-left{0%{opacity:1;transform:scale(1)}80%{opacity:0.7;transform:translateX(0px) scale(0.7)}100%{opacity:0.7;transform:translateX(-2000px) scale(0.7)}}.animation\\:back-out-left{animation:"back-out-left" 1s;}');

  assertRule("animation:none", ".animation\\:none{animation:none;}");

  assertRule("animation:bogus", "");

  it("keeps generated keyframes independent from shortcut conditions and importance", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      shortcuts: { probe: "animation:skeleton" },
    });

    const conditioned = (await generator.generate("probe@hover", { minify: true, preflights: false })).getLayer("shortcuts");
    const important = (await generator.generate("probe!", { minify: true, preflights: false })).getLayer("shortcuts");

    expect(conditioned).toEqual('.probe\\@hover:hover{animation:"skeleton" 1000ms ease-in-out infinite alternate-reverse;}@keyframes skeleton{from{background-color:var(--color-neutral-200)}to{background-color:var(--color-neutral-300)}}');
    expect(important).toEqual('.probe\\!{animation:"skeleton" 1000ms ease-in-out infinite alternate-reverse !important;}@keyframes skeleton{from{background-color:var(--color-neutral-200)}to{background-color:var(--color-neutral-300)}}');
  });

  assertRule("animation:[spin_1s_linear_infinite]", ".animation\\:\\[spin_1s_linear_infinite\\]{animation:spin 1s linear infinite;}");
  assertRule("animation:[spin,pulse]", ".animation\\:\\[spin\\,pulse\\]{animation:spin,pulse;}");
  assertRule("animation:[spin_1s_linear,pulse_2s]", ".animation\\:\\[spin_1s_linear\\,pulse_2s\\]{animation:spin 1s linear,pulse 2s;}");
  assertRule("animation:$x", ".animation\\:\\$x{animation:var(--x);}");
  assertRule("animation:inherit", ".animation\\:inherit{animation:inherit;}");
  assertRule(
    ["animation:spin", "animation-direction:reverse", "animation-fill:both", "animation-play:paused", "animation-composition:add"],
    '@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.animation\\:spin{animation:"spin" 1s linear infinite;}.animation-direction\\:reverse{animation-direction:reverse;}.animation-fill\\:both{animation-fill-mode:both;}.animation-play\\:paused{animation-play-state:paused;}.animation-composition\\:add{animation-composition:add;}',
  );

  it("ignores inherited animation structure fields", async () => {
    const animation = Object.create({
      keyframes: { probe: "from{opacity:0}to{opacity:1}" },
      durations: { probe: "2s" },
      timingFns: { probe: "linear" },
      iterations: { probe: "infinite" },
      properties: { probe: { opacity: "0" } },
    });
    const handler = animations[0][1] as DynamicMatcher<Theme>;
    const match = "animation:probe".match(animations[0][0] as RegExp);
    const result = match && (await handler(match, { symbols, theme: { animation } } as RuleContext<Theme>));
    const auxiliaryAnimation = Object.assign(
      Object.create({
        durations: { probe: "2s" },
        timingFns: { probe: "linear" },
        iterations: { probe: "infinite" },
        properties: { probe: { opacity: "0" } },
      }),
      { keyframes: { probe: "from{opacity:0}to{opacity:1}" } },
    );
    const auxiliaryResult = match && (await handler(match, { symbols, theme: { animation: auxiliaryAnimation } } as RuleContext<Theme>));

    expect(result).toEqual(undefined);
    expect(Array.isArray(auxiliaryResult) ? auxiliaryResult[0] : undefined).toEqual({ animation: '"probe" 1s' });
  });

  it("does not let theme animation data inject unrelated declarations", async () => {
    const handler = animations[0][1] as DynamicMatcher<Theme>;
    const match = "animation:probe".match(animations[0][0] as RegExp);
    const animation = {
      keyframes: { probe: "from{opacity:0}to{opacity:1}" },
      properties: { probe: { opacity: "0", "transform-origin": "left", "backface-visibility": "visible !important" } },
    } as unknown as Theme["animation"];
    const result = match && (await handler(match, { symbols, theme: { animation } } as RuleContext<Theme>));

    expect(Array.isArray(result) ? result[0] : undefined).toEqual({ animation: '"probe" 1s' });
  });

  assertMerge(["animation:none", "animation-name:spin"], "animation:none animation-name:spin");
  assertMerge(["animation-name:spin", "animation:none"], "animation:none");
  assertMerge(["animation:none", "animation-duration:300"], "animation:none animation-duration:300");
  assertMerge(["animation-duration:300", "animation:none"], "animation:none");
  assertMerge(["animation:none", "animation-timing:linear"], "animation:none animation-timing:linear");
  assertMerge(["animation-timing:linear", "animation:none"], "animation:none");
  assertMerge(["animation:none", "animation-fill:both"], "animation:none animation-fill:both");
  assertMerge(["animation-fill:both", "animation:none"], "animation:none");
  assertMerge(["animation-composition:add", "animation:spin"], "animation-composition:add animation:spin");
  assertMerge(["animation:spin", "animation-composition:add"], "animation:spin animation-composition:add");
  assertMerge(["animation-composition:add!", "animation:spin"], "animation-composition:add! animation:spin");
  assertMerge(["animation-composition:add", "animation:spin!"], "animation-composition:add animation:spin!");
  assertMerge(["animation:spin!", "animation-composition:add"], "animation:spin! animation-composition:add");
  assertMerge(["animation-composition:add!", "animation:spin!"], "animation-composition:add! animation:spin!");
  assertMerge(["animation-composition:add@hover", "animation:spin@hover"], "animation-composition:add@hover animation:spin@hover");
  assertMerge(["animation:spin@hover", "animation-composition:add@hover"], "animation:spin@hover animation-composition:add@hover");
  assertMerge(["animation-composition:add@hover", "animation:spin@focus"], "animation-composition:add@hover animation:spin@focus");
  assertMerge(["animation-composition:add", "animation:spin", "animation-composition:accumulate"], "animation:spin animation-composition:accumulate");
  assertMerge(["animation-composition:add!", "animation:spin", "animation-composition:accumulate"], "animation-composition:add! animation:spin");
  assertMerge(["animation:none", "animation:[spin_1s_linear]"], "animation:[spin_1s_linear]");
  assertMerge(["animation:none!", "animation-duration:300"], "animation:none!");
  assertMerge(["animation-duration:300", "animation:none!"], "animation:none!");
  assertMerge(["animation:none@hover", "animation-duration:300"], "animation:none@hover animation-duration:300");
  assertMerge(["animation-duration:300@hover", "animation:none@hover"], "animation:none@hover");
});

describe("keyframes:<name> (removed public syntax)", () => {
  assertRule("keyframes:spin", "");
  assertRule("keyframes:spin@hover", "");
  assertRule("keyframes:spin!", "");
  assertRule("keyframes:bogus", "");
});

describe("animation-name", () => {
  assertRule("animation-name:spin", ".animation-name\\:spin{animation-name:spin;}");
  assertRule("animation-name:café", ".animation-name\\:café{animation-name:café;}");
  assertRule("animation-name:none", ".animation-name\\:none{animation-name:none;}");
  assertRule("animation-name:[a,b]", ".animation-name\\:\\[a\\,b\\]{animation-name:a,b;}");
  assertRule("animation-name:[spin,_pulse]", ".animation-name\\:\\[spin\\,_pulse\\]{animation-name:spin, pulse;}");
  assertRule("animation-name:[spin/*,*/,_pulse]", ".animation-name\\:\\[spin\\/\\*\\,\\*\\/\\,_pulse\\]{animation-name:spin/*,*/, pulse;}");
  assertRule("animation-name:[sp/*x*/in]", ".animation-name\\:\\[sp\\/\\*x\\*\\/in\\]{animation-name:sp/*x*/in;}");
  assertRule("animation-name:[spin,_foo()]", ".animation-name\\:\\[spin\\,_foo\\(\\)\\]{animation-name:spin, foo();}");
  assertRule("animation-name:$x", ".animation-name\\:\\$x{animation-name:var(--x);}");
  assertRule("animation-name:$x|spin", ".animation-name\\:\\$x\\|spin{animation-name:var(--x, spin);}");
  assertRule("animation-name:$x,spin", "");
  assertRule("animation-name:1spin", "");
  assertRule("animation-name:spin/flash", "");
  assertRule("animation-name:NONE", "");
  assertRule("animation-name:[NONE]", ".animation-name\\:\\[NONE\\]{animation-name:NONE;}");
  assertRule("animation-name:default", "");
  assertRule("animation-name:DEFAULT", "");

  assertMerge(["animation-name:spin", "animation-name:none"], "animation-name:none");

  it("does not emit custom theme keyframes", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      theme: { animation: { keyframes: { probe: "  {from{opacity:0}to{opacity:1}}  " } } },
    });
    const css = (await generator.generate("animation-name:probe", { minify: true, preflights: false })).css;

    expect(css).toEqual(".animation-name\\:probe{animation-name:probe;}");
  });

  it("does not interpolate an invalid custom theme key into @keyframes", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      theme: { animation: { keyframes: { "1bad": "from{opacity:0}to{opacity:1}", NONE: "from{opacity:0}to{opacity:1}" } } },
    });
    const css = (await generator.generate("animation:1bad animation-name:1bad animation:NONE animation-name:NONE", { minify: true, preflights: false })).css;

    expect(css).toEqual("");
  });
});

it("suggests named and arbitrary animation-name forms", async () => {
  const autocomplete = createAutocomplete((await testerPromise).generator);
  const suggestions = await autocomplete.suggest("animation-name:");

  expect(suggestions.includes("animation-name:none")).toEqual(true);
  expect(suggestions.includes("animation-name:spin")).toEqual(true);
  expect(suggestions.includes("animation-name:[]")).toEqual(true);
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
  assertRule("animation-duration:[1s/*,*/,_2s]", ".animation-duration\\:\\[1s\\/\\*\\,\\*\\/\\,_2s\\]{animation-duration:1s/*,*/, 2s;}");
  assertRule("animation-duration:[1/*x*/s]", "");
  assertRule("animation-duration:[foo]", "");
  assertRule("animation-duration:$x", ".animation-duration\\:\\$x{animation-duration:var(--x);}");
  assertRule("animation-duration:inherit", ".animation-duration\\:inherit{animation-duration:inherit;}");
  assertRule("animation-duration:foo", "");

  assertMerge(["animation-duration:150", "animation-duration:300"], "animation-duration:300");
});

describe("animation-delay", () => {
  assertRule("animation-delay:100", ".animation-delay\\:100{animation-delay:100ms;}");
  assertRule("animation-delay:-100", ".animation-delay\\:-100{animation-delay:-100ms;}");
  assertRule("animation-delay:[0.5s]", ".animation-delay\\:\\[0\\.5s\\]{animation-delay:0.5s;}");
  assertRule("animation-delay:[-/*x*/1s]", "");
  assertRule("animation-delay:[foo]", "");
  assertRule("animation-delay:$x", ".animation-delay\\:\\$x{animation-delay:var(--x);}");
  assertRule("animation-delay:inherit", ".animation-delay\\:inherit{animation-delay:inherit;}");
  assertRule("animation-delay:none", "");

  assertMerge(["animation-delay:100", "animation-delay:200"], "animation-delay:200");
});

describe("animation-timing-function (animation-timing)", () => {
  assertRule("animation-timing:ease-in", ".animation-timing\\:ease-in{animation-timing-function:ease-in;}");
  assertRule("animation-timing:accelerate", ".animation-timing\\:accelerate{animation-timing-function:var(--timing-accelerate);}");
  assertRule("animation-timing:tooltip", ".animation-timing\\:tooltip{animation-timing-function:var(--timing-tooltip);}");
  assertRule("animation-timing-function:ease-in", "");
  assertRule("animation-timing:linear", ".animation-timing\\:linear{animation-timing-function:linear;}");
  assertRule("animation-timing:[linear(0)]", ".animation-timing\\:\\[linear\\(0\\)\\]{animation-timing-function:linear(0);}");
  assertRule("animation-timing:[linear(0_0%_100%)]", ".animation-timing\\:\\[linear\\(0_0\\%_100\\%\\)\\]{animation-timing-function:linear(0 0% 100%);}");
  assertRule("animation-timing:[linear(0,0)]", ".animation-timing\\:\\[linear\\(0\\,0\\)\\]{animation-timing-function:linear(0,0);}");
  assertRule("animation-timing:[linear(0,1)]", ".animation-timing\\:\\[linear\\(0\\,1\\)\\]{animation-timing-function:linear(0,1);}");
  assertMatched("animation-timing:[linear()]", []);
  assertMatched("animation-timing:[linear(0,)]", []);
  assertMatched("animation-timing:[linear(0%)]", []);
  assertRule("animation-timing:step-start", ".animation-timing\\:step-start{animation-timing-function:step-start;}");
  assertRule("animation-timing:[ease-in-out]", ".animation-timing\\:\\[ease-in-out\\]{animation-timing-function:ease-in-out;}");
  assertRule("animation-timing:[steps(4,end)]", ".animation-timing\\:\\[steps\\(4\\,end\\)\\]{animation-timing-function:steps(4,end);}");
  assertRule("animation-timing:[linear(0%_0,100%_1)]", ".animation-timing\\:\\[linear\\(0\\%_0\\,100\\%_1\\)\\]{animation-timing-function:linear(0% 0,100% 1);}");
  assertRule("animation-timing:[linear(0%_50%_0,100%_1)]", ".animation-timing\\:\\[linear\\(0\\%_50\\%_0\\,100\\%_1\\)\\]{animation-timing-function:linear(0% 50% 0,100% 1);}");
  assertRule("animation-timing:[st\\65ps(2)]", ".animation-timing\\:\\[st\\\\65ps\\(2\\)\\]{animation-timing-function:st\\65ps(2);}");
  assertRule("animation-timing:[cubic-b\\65zier(0,0,1,1)]", ".animation-timing\\:\\[cubic-b\\\\65zier\\(0\\,0\\,1\\,1\\)\\]{animation-timing-function:cubic-b\\65zier(0,0,1,1);}");
  assertRule("animation-timing:[steps(2/**/,/**/start)]", ".animation-timing\\:\\[steps\\(2\\/\\*\\*\\/\\,\\/\\*\\*\\/start\\)\\]{animation-timing-function:steps(2/**/,/**/start);}");
  assertRule("animation-timing:[cubic-bezier(0/**/,0,1,1)]", ".animation-timing\\:\\[cubic-bezier\\(0\\/\\*\\*\\/\\,0\\,1\\,1\\)\\]{animation-timing-function:cubic-bezier(0/**/,0,1,1);}");
  assertRule("animation-timing:[steps(2,var(--position))]", ".animation-timing\\:\\[steps\\(2\\,var\\(--position\\)\\)\\]{animation-timing-function:steps(2,var(--position));}");
  assertRule("animation-timing:[cubic-bezier(var(--points))]", ".animation-timing\\:\\[cubic-bezier\\(var\\(--points\\)\\)\\]{animation-timing-function:cubic-bezier(var(--points));}");
  assertRule("animation-timing:[steps(calc(0))]", ".animation-timing\\:\\[steps\\(calc\\(0\\)\\)\\]{animation-timing-function:steps(calc(0));}");
  assertRule("animation-timing:[steps(calc(1),jump-none)]", ".animation-timing\\:\\[steps\\(calc\\(1\\)\\,jump-none\\)\\]{animation-timing-function:steps(calc(1),jump-none);}");
  assertRule("animation-timing:[steps(calc(2px_/_1px))]", ".animation-timing\\:\\[steps\\(calc\\(2px_\\/_1px\\)\\)\\]{animation-timing-function:steps(calc(2px / 1px));}");
  assertRule("animation-timing:[cubic-bezier(calc(-1),0,calc(2),1)]", ".animation-timing\\:\\[cubic-bezier\\(calc\\(-1\\)\\,0\\,calc\\(2\\)\\,1\\)\\]{animation-timing-function:cubic-bezier(clamp(0,calc(-1),1),0,clamp(0,calc(2),1),1);}");
  assertRule("animation-timing:[cubic-bezier(0,-2,1,3)]", ".animation-timing\\:\\[cubic-bezier\\(0\\,-2\\,1\\,3\\)\\]{animation-timing-function:cubic-bezier(0,-2,1,3);}");
  assertMatched("animation-timing:[steps(2,)]", []);
  assertMatched("animation-timing:[steps(2,calc(1))]", []);
  assertMatched("animation-timing:[steps(calc(2%))]", []);
  assertMatched("animation-timing:[steps(1/**/0)]", []);
  assertMatched("animation-timing:[cubic-bezier(0,0,1.1,1)]", []);
  assertMatched("animation-timing:[cubic-bezier(0%,0,1,1)]", []);
  assertMatched("animation-timing:[cubic-bezier(0,0,1)]", []);
  assertMatched("animation-timing:[cubic-bezier(0,0,1,1,)]", []);
  assertMatched("animation-timing:[cubic-bezier(var(points))]", []);
  assertMatched("animation-timing:[cubic-bezier(var(--points,;))]", []);
  assertMatched("animation-timing:[steps(2,var(--position,!))]", []);
  assertRule("animation-timing:[steps(1.0,end)]", "");
  assertRule("animation-timing:[steps(1e0,end)]", "");
  assertRule("animation-timing:[foo]", "");
  assertRule("animation-timing:$x", ".animation-timing\\:\\$x{animation-timing-function:var(--x);}");
  assertRule("animation-timing:inherit", ".animation-timing\\:inherit{animation-timing-function:inherit;}");
  assertRule("animation-timing:foo", "");

  assertMerge(["animation-timing:ease-in", "animation-timing:linear"], "animation-timing:linear");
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
});

describe("animation-direction", () => {
  assertRule("animation-direction:normal", ".animation-direction\\:normal{animation-direction:normal;}");
  assertRule("animation-direction:reverse", ".animation-direction\\:reverse{animation-direction:reverse;}");
  assertRule("animation-direction:alternate", ".animation-direction\\:alternate{animation-direction:alternate;}");
  assertRule("animation-direction:alternate-reverse", ".animation-direction\\:alternate-reverse{animation-direction:alternate-reverse;}");
  assertRule("animation-direction:inherit", ".animation-direction\\:inherit{animation-direction:inherit;}");
  assertRule("animation-direction:initial", ".animation-direction\\:initial{animation-direction:initial;}");
  assertRule("animation-direction:[inherit]", ".animation-direction\\:\\[inherit\\]{animation-direction:inherit;}");
  assertRule("animation-direction:[normal,_reverse]", ".animation-direction\\:\\[normal\\,_reverse\\]{animation-direction:normal, reverse;}");
  assertRule("animation-direction:[inherit,_normal]", ".animation-direction\\:\\[inherit\\,_normal\\]{animation-direction:inherit, normal;}");
  assertRule("animation-direction:$direction", ".animation-direction\\:\\$direction{animation-direction:var(--direction);}");
  assertRule("animation-direction:foo", "");
  assertRule("animation-direction:[normal,_foo]", ".animation-direction\\:\\[normal\\,_foo\\]{animation-direction:normal, foo;}");

  assertMerge(["animation-direction:normal", "animation-direction:reverse"], "animation-direction:reverse");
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
  assertRule("animation-fill:[none,_foo]", ".animation-fill\\:\\[none\\,_foo\\]{animation-fill-mode:none, foo;}");
  assertRule("animation-fill-mode:both", "");

  assertMerge(["animation-fill:none", "animation-fill:both"], "animation-fill:both");
});

describe("animation-play-state (animation-play)", () => {
  assertRule("animation-play:paused", ".animation-play\\:paused{animation-play-state:paused;}");
  assertRule("animation-play:running", ".animation-play\\:running{animation-play-state:running;}");
  assertRule("animation-play:inherit", ".animation-play\\:inherit{animation-play-state:inherit;}");
  assertRule("animation-play:[running,_paused]", ".animation-play\\:\\[running\\,_paused\\]{animation-play-state:running, paused;}");
  assertRule("animation-play:$playState", ".animation-play\\:\\$playState{animation-play-state:var(--playState);}");
  assertRule("animation-play:foo", "");
  assertRule("animation-play:[running,_foo]", ".animation-play\\:\\[running\\,_foo\\]{animation-play-state:running, foo;}");
  assertRule("animation-play-state:paused", "");

  assertMerge(["animation-play:running", "animation-play:paused"], "animation-play:paused");
});

describe("scroll-driven animation props", () => {
  assertRule("animation-composition:replace", ".animation-composition\\:replace{animation-composition:replace;}");
  assertRule("animation-composition:accumulate", ".animation-composition\\:accumulate{animation-composition:accumulate;}");
  assertRule("animation-composition:foo", "");
  assertRule("animation-composition:[replace,_foo]", ".animation-composition\\:\\[replace\\,_foo\\]{animation-composition:replace, foo;}");
  assertRule("animation-timeline:auto", ".animation-timeline\\:auto{animation-timeline:auto;}");
  assertRule("animation-timeline:none", ".animation-timeline\\:none{animation-timeline:none;}");
  assertRule("animation-timeline:--t", ".animation-timeline\\:--t{animation-timeline:--t;}");
  assertRule("animation-timeline:foo", "");
  assertRule("animation-timeline:[scroll()]", ".animation-timeline\\:\\[scroll\\(\\)\\]{animation-timeline:scroll();}");
  assertRule("animation-timeline:[scroll(root_x)]", ".animation-timeline\\:\\[scroll\\(root_x\\)\\]{animation-timeline:scroll(root x);}");
  assertRule("animation-timeline:[scroll(x_nearest)]", ".animation-timeline\\:\\[scroll\\(x_nearest\\)\\]{animation-timeline:scroll(x nearest);}");
  // Brackets are a raw escape; semantic validation belongs to bare values.
  assertRule("animation-timeline:scroll(foo)", "");
  assertRule("animation-timeline:[scroll(foo)]", ".animation-timeline\\:\\[scroll\\(foo\\)\\]{animation-timeline:scroll(foo);}");
  assertRule("animation-timeline:[scroll(root_nearest)]", ".animation-timeline\\:\\[scroll\\(root_nearest\\)\\]{animation-timeline:scroll(root nearest);}");
  assertRule("animation-timeline:[view(block_auto_10%)]", ".animation-timeline\\:\\[view\\(block_auto_10\\%\\)\\]{animation-timeline:view(block auto 10%);}");
  assertRule("animation-timeline:[view(nope)]", ".animation-timeline\\:\\[view\\(nope\\)\\]{animation-timeline:view(nope);}");
  assertRule("animation-timeline:[view(block_inline)]", ".animation-timeline\\:\\[view\\(block_inline\\)\\]{animation-timeline:view(block inline);}");
  assertRule("animation-timeline:[view(auto_10%_20%)]", ".animation-timeline\\:\\[view\\(auto_10\\%_20\\%\\)\\]{animation-timeline:view(auto 10% 20%);}");
  assertRule("animation-timeline:[auto,_--t,_scroll()]", ".animation-timeline\\:\\[auto\\,_--t\\,_scroll\\(\\)\\]{animation-timeline:auto, --t, scroll();}");
  assertRule("animation-timeline:foo", "");
  assertRule("animation-timeline:[foo]", ".animation-timeline\\:\\[foo\\]{animation-timeline:foo;}");
  assertRule("animation-range:normal", "");
  assertRule("animation-range:scroll", "");
  assertRule("animation-range:[entry_10%_exit_90%]", "");
  assertRule("animation-range:$range", "");
  assertRule("animation-range:inherit", "");
  assertRule("animation-range:foo", "");
  assertRule("animation-range-start:entry", ".animation-range-start\\:entry{animation-range-start:entry;}");
  assertRule("animation-range-start:10%", ".animation-range-start\\:10\\%{animation-range-start:10%;}");
  assertRule("animation-range-start:2rem", ".animation-range-start\\:2rem{animation-range-start:2rem;}");
  assertRule("animation-range-start:1rcap", ".animation-range-start\\:1rcap{animation-range-start:1rcap;}");
  assertRule("animation-range-start:+2rem", "");
  assertRule("animation-range-start:1e2px", "");
  assertRule("animation-range-start:foo", "");
  assertRule("animation-range-end:exit", ".animation-range-end\\:exit{animation-range-end:exit;}");
  assertRule("animation-range-end:90%", ".animation-range-end\\:90\\%{animation-range-end:90%;}");
  assertRule("animation-range-end:foo", "");
  assertRule("animation-range-start:[cover]", ".animation-range-start\\:\\[cover\\]{animation-range-start:cover;}");
  assertRule("animation-range-start:[entry_foo]", "");
  assertRule("animation-range-end:[100%]", ".animation-range-end\\:\\[100\\%\\]{animation-range-end:100%;}");

  assertMerge(["animation-range-start:[entry_10%]", "animation-range-end:[exit_90%]"], "animation-range-start:[entry_10%] animation-range-end:[exit_90%]");
  assertMerge(["animation-range-start:[cover]", "animation-range-start:[entry_10%]"], "animation-range-start:[entry_10%]");
  assertMerge(["animation-range-end:[100%]", "animation-range-end:[exit_90%]"], "animation-range-end:[exit_90%]");
});

it("suggests accepted animation timeline and range forms", async () => {
  const autocomplete = createAutocomplete((await testerPromise).generator);
  const timelineSuggestions = await autocomplete.suggest("animation-timeline:");
  const rangeStartSuggestions = await autocomplete.suggest("animation-range-start:");
  const rangeEndSuggestions = await autocomplete.suggest("animation-range-end:");

  expect(timelineSuggestions.includes("animation-timeline:none")).toEqual(true);
  expect(timelineSuggestions.includes("animation-timeline:--timeline")).toEqual(true);
  expect(timelineSuggestions.includes("animation-timeline:[scroll()]")).toEqual(true);
  expect(timelineSuggestions.includes("animation-timeline:[view()]")).toEqual(true);
  expect(rangeStartSuggestions.includes("animation-range-start:entry")).toEqual(true);
  expect(rangeStartSuggestions.includes("animation-range-start:10%")).toEqual(true);
  expect(rangeStartSuggestions.includes("animation-range-start:1rem")).toEqual(true);
  expect(rangeEndSuggestions.includes("animation-range-end:exit-crossing")).toEqual(true);
  expect(rangeEndSuggestions.includes("animation-range-end:90%")).toEqual(true);
});
