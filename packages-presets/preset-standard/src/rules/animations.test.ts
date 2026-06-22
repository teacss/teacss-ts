import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("animate (named theme animations, on-demand @keyframes)", () => {
  // resolves theme keyframes → full shorthand (duration/timing/count) + sibling @keyframes (emitted only when used).
  assertRule("animate:spin", "@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.animate\\:spin{animation:spin 1s infinite;}");
  // a name whose theme entry carries a timing-function folds it into the shorthand.
  assertRule("animate:ping", "@keyframes ping{0%{transform:scale(1);opacity:1}75%,100%{transform:scale(2);opacity:0}}.animate\\:ping{animation:ping 1s cubic-bezier(0,0,.2,1) infinite;}");
  // a name with per-name extra declarations applies them alongside the shorthand.
  assertRule(
    "animate:bounce-alt",
    "@keyframes bounce-alt{from,20%,53%,80%,to{animation-timing-function:cubic-bezier(0.215,0.61,0.355,1);transform:translate3d(0,0,0)}40%,43%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-30px,0)}70%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-15px,0)}90%{transform:translate3d(0,-4px,0)}}.animate\\:bounce-alt{animation:bounce-alt 1s infinite;transform-origin:center bottom;}",
  );
  // a name with no theme duration defaults to `1s` (so the animation actually runs).
  assertRule("animate:flash", "@keyframes flash{from,50%,to{opacity:1}25%,75%{opacity:0}}.animate\\:flash{animation:flash 1s;}");
  // `animate:[a,b,…]` — all bare theme names → expand each + merge into a comma list + emit every @keyframes.
  assertRule(
    "animate:[spin,pulse]",
    "@keyframes pulse{0%, 100% {opacity:1} 50% {opacity:.5}}@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.animate\\:\\[spin\\,pulse\\]{animation:spin 1s infinite,pulse 2s cubic-bezier(0.4,0,.6,1) infinite;}",
  );
  // an item that isn't a bare theme name (underscore/unit, or unknown) → nothing (use `animation:` for raw).
  assertRule("animate:[spin_1s,pulse]", "");
  assertRule("animate:[spin,unknownX]", "");
  // `animate:` is theme-names only — `none` (use `animation:none`) and unknown names emit nothing.
  assertRule("animate:none", "");
  assertRule("animate:bogus", "");
});

describe("keyframes:<name> (standalone @keyframes, on-demand)", () => {
  // emits ONLY the @keyframes block (no animation shorthand) — pairs with a custom `animation:[…]`.
  assertRule("keyframes:spin", "@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}");
  assertRule("keyframes:flash", "@keyframes flash{from,50%,to{opacity:1}25%,75%{opacity:0}}");
  // unknown name emits nothing.
  assertRule("keyframes:bogus", "");
});

describe("animation (shorthand) / animation-name", () => {
  // shorthand: `none` keyword, a bare keyframes name, arbitrary shorthand, `$var`.
  assertRule("animation:none", ".animation\\:none{animation:none;}");
  assertRule("animation:spin", ".animation\\:spin{animation:spin;}");
  assertRule("animation:[spin_1s_linear_infinite]", ".animation\\:\\[spin_1s_linear_infinite\\]{animation:spin 1s linear infinite;}");
  assertRule("animation:$x", ".animation\\:\\$x{animation:var(--x);}");
  // `animation:` is purely raw/verbatim (no theme expansion, no @keyframes) — even a comma list of
  // theme names passes through as-is (use `animate:[…]` for theme expansion). cubic-bezier commas survive.
  assertRule("animation:[spin,pulse]", ".animation\\:\\[spin\\,pulse\\]{animation:spin,pulse;}");
  assertRule("animation:[spin_1s_linear,pulse_2s]", ".animation\\:\\[spin_1s_linear\\,pulse_2s\\]{animation:spin 1s linear,pulse 2s;}");
  // animation-name: any custom-ident passes through (names are open-ended); list / `$var`.
  assertRule("animation-name:spin", ".animation-name\\:spin{animation-name:spin;}");
  assertRule("animation-name:none", ".animation-name\\:none{animation-name:none;}");
  assertRule("animation-name:[a,b]", ".animation-name\\:\\[a\\,b\\]{animation-name:a,b;}");
  assertRule("animation-name:$x", ".animation-name\\:\\$x{animation-name:var(--x);}");
});

describe("animation-duration", () => {
  // time handler (no theme scale).
  assertRule("animation-duration:1s", ".animation-duration\\:1s{animation-duration:1s;}");
  assertRule("animation-duration:150", ".animation-duration\\:150{animation-duration:150ms;}");
  assertRule("animation-duration:0", ".animation-duration\\:0{animation-duration:0s;}");
  assertRule("animation-duration:[2000ms]", ".animation-duration\\:\\[2000ms\\]{animation-duration:2000ms;}");
  assertRule("animation-duration:$x", ".animation-duration\\:\\$x{animation-duration:var(--x);}");
  assertRule("animation-duration:inherit", ".animation-duration\\:inherit{animation-duration:inherit;}");
  assertRule("animation-duration:foo", "");
});

describe("animation-delay", () => {
  assertRule("animation-delay:100", ".animation-delay\\:100{animation-delay:100ms;}");
  assertRule("animation-delay:[0.5s]", ".animation-delay\\:\\[0\\.5s\\]{animation-delay:0.5s;}");
  assertRule("animation-delay:$x", ".animation-delay\\:\\$x{animation-delay:var(--x);}");
  assertRule("animation-delay:inherit", ".animation-delay\\:inherit{animation-delay:inherit;}");
  // no theme scale → `none` is not a value (use `animation-delay:0`).
  assertRule("animation-delay:none", "");
});

describe("animation-timing-function (animation-timing)", () => {
  // theme easing curves reference the shared `--timing-<key>` var (emitted by the preflight).
  assertRule("animation-timing:ease-in", ".animation-timing\\:ease-in{animation-timing-function:var(--timing-ease-in);}");
  assertRule("animation-timing:tooltip", ".animation-timing\\:tooltip{animation-timing-function:var(--timing-tooltip);}");
  assertRule("animation-timing-function:ease-in", ".animation-timing-function\\:ease-in{animation-timing-function:var(--timing-ease-in);}");
  // whitelisted CSS keywords pass through; arbitrary `[…]` / `$var` / globals too.
  assertRule("animation-timing:linear", ".animation-timing\\:linear{animation-timing-function:linear;}");
  assertRule("animation-timing:step-start", ".animation-timing\\:step-start{animation-timing-function:step-start;}");
  assertRule("animation-timing:[ease-in-out]", ".animation-timing\\:\\[ease-in-out\\]{animation-timing-function:ease-in-out;}");
  assertRule("animation-timing:[steps(4,end)]", ".animation-timing\\:\\[steps\\(4\\,end\\)\\]{animation-timing-function:steps(4,end);}");
  assertRule("animation-timing:$x", ".animation-timing\\:\\$x{animation-timing-function:var(--x);}");
  assertRule("animation-timing:inherit", ".animation-timing\\:inherit{animation-timing-function:inherit;}");
  // a non-whitelisted bare token is rejected (no blind pass-through).
  assertRule("animation-timing:foo", "");
});

describe("animation-iteration-count (animation-count)", () => {
  // `<number> | infinite` (+ bracket / cssvar / global); junk rejected.
  assertRule("animation-count:3", ".animation-count\\:3{animation-iteration-count:3;}");
  assertRule("animation-count:2.5", ".animation-count\\:2\\.5{animation-iteration-count:2.5;}");
  assertRule("animation-count:infinite", ".animation-count\\:infinite{animation-iteration-count:infinite;}");
  assertRule("animation-count:[3]", ".animation-count\\:\\[3\\]{animation-iteration-count:3;}");
  assertRule("animation-count:$x", ".animation-count\\:\\$x{animation-iteration-count:var(--x);}");
  assertRule("animation-count:inherit", ".animation-count\\:inherit{animation-iteration-count:inherit;}");
  assertRule("animation-iteration-count:infinite", ".animation-iteration-count\\:infinite{animation-iteration-count:infinite;}");
  assertRule("animation-count:foo", "");
});

describe("animation-direction", () => {
  assertRule("animation-direction:normal", ".animation-direction\\:normal{animation-direction:normal;}");
  assertRule("animation-direction:reverse", ".animation-direction\\:reverse{animation-direction:reverse;}");
  assertRule("animation-direction:alternate", ".animation-direction\\:alternate{animation-direction:alternate;}");
  assertRule("animation-direction:alternate-reverse", ".animation-direction\\:alternate-reverse{animation-direction:alternate-reverse;}");
  assertRule("animation-direction:inherit", ".animation-direction\\:inherit{animation-direction:inherit;}");
  assertRule("animation-direction:initial", ".animation-direction\\:initial{animation-direction:initial;}");
  // enum-only (no abbrev, no arbitrary/$var); junk emits nothing.
  assertRule("animation-direction:foo", "");
});

describe("animation-fill-mode (animation-fill)", () => {
  assertRule("animation-fill-mode:none", ".animation-fill-mode\\:none{animation-fill-mode:none;}");
  assertRule("animation-fill:forwards", ".animation-fill\\:forwards{animation-fill-mode:forwards;}");
  assertRule("animation-fill:backwards", ".animation-fill\\:backwards{animation-fill-mode:backwards;}");
  assertRule("animation-fill:both", ".animation-fill\\:both{animation-fill-mode:both;}");
  assertRule("animation-fill-mode:both", ".animation-fill-mode\\:both{animation-fill-mode:both;}");
  assertRule("animation-fill:inherit", ".animation-fill\\:inherit{animation-fill-mode:inherit;}");
  assertRule("animation-fill:foo", "");
});

describe("animation-play-state (animation-play)", () => {
  assertRule("animation-play-state:paused", ".animation-play-state\\:paused{animation-play-state:paused;}");
  assertRule("animation-play:paused", ".animation-play\\:paused{animation-play-state:paused;}");
  assertRule("animation-play:running", ".animation-play\\:running{animation-play-state:running;}");
  assertRule("animation-play:inherit", ".animation-play\\:inherit{animation-play-state:inherit;}");
  assertRule("animation-play:foo", "");
});

describe("scroll-driven animation props", () => {
  // animation-composition — enum.
  assertRule("animation-composition:replace", ".animation-composition\\:replace{animation-composition:replace;}");
  assertRule("animation-composition:accumulate", ".animation-composition\\:accumulate{animation-composition:accumulate;}");
  assertRule("animation-composition:foo", "");
  // animation-timeline — auto/none + dashed-ident (passthrough) + functions via [].
  assertRule("animation-timeline:auto", ".animation-timeline\\:auto{animation-timeline:auto;}");
  assertRule("animation-timeline:none", ".animation-timeline\\:none{animation-timeline:none;}");
  assertRule("animation-timeline:--t", ".animation-timeline\\:--t{animation-timeline:--t;}");
  assertRule("animation-timeline:[scroll()]", ".animation-timeline\\:\\[scroll\\(\\)\\]{animation-timeline:scroll();}");
  // animation-range (+ start / end) — normal + ranges/lengths via [].
  assertRule("animation-range:normal", ".animation-range\\:normal{animation-range:normal;}");
  assertRule("animation-range:[entry_exit]", ".animation-range\\:\\[entry_exit\\]{animation-range:entry exit;}");
  assertRule("animation-range-start:[cover]", ".animation-range-start\\:\\[cover\\]{animation-range-start:cover;}");
  assertRule("animation-range-end:[100%]", ".animation-range-end\\:\\[100\\%\\]{animation-range-end:100%;}");
});
