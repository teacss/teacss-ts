import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("animation (named theme animations, on-demand @keyframes)", () => {
  // resolves theme keyframes → full shorthand (duration/timing/count) + sibling @keyframes (emitted only when used).
  assertRule("animation:spin", "@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.animation\\:spin{animation:spin 1s infinite;}");
  // a name whose theme entry carries a timing-function folds it into the shorthand.
  assertRule("animation:ping", "@keyframes ping{0%{transform:scale(1);opacity:1}75%,100%{transform:scale(2);opacity:0}}.animation\\:ping{animation:ping 1s cubic-bezier(0,0,.2,1) infinite;}");
  // a name with per-name extra declarations applies them alongside the shorthand.
  assertRule(
    "animation:bounce-alt",
    "@keyframes bounce-alt{from,20%,53%,80%,to{animation-timing-function:cubic-bezier(0.215,0.61,0.355,1);transform:translate3d(0,0,0)}40%,43%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-30px,0)}70%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-15px,0)}90%{transform:translate3d(0,-4px,0)}}.animation\\:bounce-alt{animation:bounce-alt 1s infinite;transform-origin:center bottom;}",
  );
  // a name with no theme duration defaults to `1s` (so the animation actually runs).
  assertRule("animation:flash", "@keyframes flash{from,50%,to{opacity:1}25%,75%{opacity:0}}.animation\\:flash{animation:flash 1s;}");
  // `none` resets the animation.
  assertRule("animation:none", ".animation\\:none{animation:none;}");
  // an unknown bare name (not in theme) emits nothing — use `[…]` for a raw shorthand.
  assertRule("animation:bogus", "");
  // `[…]` / `$var` → raw shorthand, verbatim (no theme expansion, no @keyframes; you supply timing &
  // keyframes yourself). `_`→space, commas survive a comma list of animations.
  assertRule("animation:[spin_1s_linear_infinite]", ".animation\\:\\[spin_1s_linear_infinite\\]{animation:spin 1s linear infinite;}");
  assertRule("animation:[spin,pulse]", ".animation\\:\\[spin\\,pulse\\]{animation:spin,pulse;}");
  assertRule("animation:[spin_1s_linear,pulse_2s]", ".animation\\:\\[spin_1s_linear\\,pulse_2s\\]{animation:spin 1s linear,pulse 2s;}");
  assertRule("animation:$x", ".animation\\:\\$x{animation:var(--x);}");

  const animationLonghands = ["animation-name:spin", "animation-duration:300", "animation-timing:linear", "animation-delay:100", "animation-iteration:3", "animation-direction:reverse", "animation-fill:both", "animation-play:paused"];
  for (const narrow of animationLonghands) {
    assertMerge(["animation:none", narrow], `animation:none ${narrow}`);
    assertMerge([narrow, "animation:none"], "animation:none");
  }
  assertMerge(["animation:none", "animation:[spin_1s_linear]"], "animation:[spin_1s_linear]");
  assertMerge(["animation:none!", "animation-duration:300"], "animation:none!");
  assertMerge(["animation-duration:300", "animation:none!"], "animation:none!");
  assertMerge(["animation:none@hover", "animation-duration:300"], "animation:none@hover animation-duration:300");
  assertMerge(["animation-duration:300@hover", "animation:none@hover"], "animation:none@hover");
});

describe("keyframes:<name> (standalone @keyframes, on-demand)", () => {
  // emits ONLY the @keyframes block (no animation shorthand) — pairs with `animation-name:` + the timing longhands.
  assertRule("keyframes:spin", "@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}");
  assertRule("keyframes:flash", "@keyframes flash{from,50%,to{opacity:1}25%,75%{opacity:0}}");
  // unknown name emits nothing.
  assertRule("keyframes:bogus", "");
});

describe("animation-name", () => {
  // the longhand naming which @keyframes to play — any custom-ident passes through (names are open-ended); list / `$var`.
  assertRule("animation-name:spin", ".animation-name\\:spin{animation-name:spin;}");
  assertRule("animation-name:none", ".animation-name\\:none{animation-name:none;}");
  assertRule("animation-name:[a,b]", ".animation-name\\:\\[a\\,b\\]{animation-name:a,b;}");
  assertRule("animation-name:$x", ".animation-name\\:\\$x{animation-name:var(--x);}");

  assertMerge(["animation-name:spin", "animation-name:none"], "animation-name:none");
  assertMerge(["animation-name:spin!", "animation-name:none"], "animation-name:spin!");
  assertMerge(["animation-name:spin@hover", "animation-name:none"], "animation-name:spin@hover animation-name:none");
  assertMerge(["animation-name:spin@hover", "animation-name:none@hover"], "animation-name:none@hover");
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

  assertMerge(["animation-duration:150", "animation-duration:300"], "animation-duration:300");
  assertMerge(["animation-duration:150!", "animation-duration:300"], "animation-duration:150!");
  assertMerge(["animation-duration:150@hover", "animation-duration:300"], "animation-duration:150@hover animation-duration:300");
  assertMerge(["animation-duration:150@hover", "animation-duration:300@hover"], "animation-duration:300@hover");
});

describe("animation-delay", () => {
  assertRule("animation-delay:100", ".animation-delay\\:100{animation-delay:100ms;}");
  assertRule("animation-delay:[0.5s]", ".animation-delay\\:\\[0\\.5s\\]{animation-delay:0.5s;}");
  assertRule("animation-delay:$x", ".animation-delay\\:\\$x{animation-delay:var(--x);}");
  assertRule("animation-delay:inherit", ".animation-delay\\:inherit{animation-delay:inherit;}");
  // no theme scale → `none` is not a value (use `animation-delay:0`).
  assertRule("animation-delay:none", "");

  assertMerge(["animation-delay:100", "animation-delay:200"], "animation-delay:200");
  assertMerge(["animation-delay:100!", "animation-delay:200"], "animation-delay:100!");
  assertMerge(["animation-delay:100@hover", "animation-delay:200"], "animation-delay:100@hover animation-delay:200");
  assertMerge(["animation-delay:100@hover", "animation-delay:200@hover"], "animation-delay:200@hover");
});

describe("animation-timing-function (animation-timing)", () => {
  // theme easing curves reference the shared `--timing-<key>` var (emitted by the preflight).
  assertRule("animation-timing:ease-in", ".animation-timing\\:ease-in{animation-timing-function:var(--timing-ease-in);}");
  assertRule("animation-timing:tooltip", ".animation-timing\\:tooltip{animation-timing-function:var(--timing-tooltip);}");
  assertRule("animation-timing-function:ease-in", ""); // 别名删除(v00.02)
  // whitelisted CSS keywords pass through; arbitrary `[…]` / `$var` / globals too.
  assertRule("animation-timing:linear", ".animation-timing\\:linear{animation-timing-function:linear;}");
  assertRule("animation-timing:step-start", ".animation-timing\\:step-start{animation-timing-function:step-start;}");
  assertRule("animation-timing:[ease-in-out]", ".animation-timing\\:\\[ease-in-out\\]{animation-timing-function:ease-in-out;}");
  assertRule("animation-timing:[steps(4,end)]", ".animation-timing\\:\\[steps\\(4\\,end\\)\\]{animation-timing-function:steps(4,end);}");
  assertRule("animation-timing:$x", ".animation-timing\\:\\$x{animation-timing-function:var(--x);}");
  assertRule("animation-timing:inherit", ".animation-timing\\:inherit{animation-timing-function:inherit;}");
  // a non-whitelisted bare token is rejected (no blind pass-through).
  assertRule("animation-timing:foo", "");

  assertMerge(["animation-timing:ease-in", "animation-timing:linear"], "animation-timing:linear");
  assertMerge(["animation-timing:ease-in!", "animation-timing:linear"], "animation-timing:ease-in!");
  assertMerge(["animation-timing:ease-in@hover", "animation-timing:linear"], "animation-timing:ease-in@hover animation-timing:linear");
  assertMerge(["animation-timing:ease-in@hover", "animation-timing:linear@hover"], "animation-timing:linear@hover");
});

describe("animation-iteration-count (animation-iteration)", () => {
  // 规范名 animation-iteration(中间名;`<number> | infinite` + bracket / cssvar / global;junk rejected)
  assertRule("animation-iteration:3", ".animation-iteration\\:3{animation-iteration-count:3;}");
  assertRule("animation-iteration:2.5", ".animation-iteration\\:2\\.5{animation-iteration-count:2.5;}");
  assertRule("animation-iteration:infinite", ".animation-iteration\\:infinite{animation-iteration-count:infinite;}");
  assertRule("animation-iteration:[3]", ".animation-iteration\\:\\[3\\]{animation-iteration-count:3;}");
  assertRule("animation-iteration:$x", ".animation-iteration\\:\\$x{animation-iteration-count:var(--x);}");
  assertRule("animation-iteration:inherit", ".animation-iteration\\:inherit{animation-iteration-count:inherit;}");
  assertRule("animation-iteration:foo", "");
  // 删除的别名 → 不再产出(v00.02)
  assertRule("animation-count:3", "");
  assertRule("animation-iteration-count:infinite", "");

  assertMerge(["animation-iteration:1", "animation-iteration:3"], "animation-iteration:3");
  assertMerge(["animation-iteration:1!", "animation-iteration:3"], "animation-iteration:1!");
  assertMerge(["animation-iteration:1@hover", "animation-iteration:3"], "animation-iteration:1@hover animation-iteration:3");
  assertMerge(["animation-iteration:1@hover", "animation-iteration:3@hover"], "animation-iteration:3@hover");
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

  assertMerge(["animation-direction:normal", "animation-direction:reverse"], "animation-direction:reverse");
  assertMerge(["animation-direction:normal!", "animation-direction:reverse"], "animation-direction:normal!");
  assertMerge(["animation-direction:normal@hover", "animation-direction:reverse"], "animation-direction:normal@hover animation-direction:reverse");
  assertMerge(["animation-direction:normal@hover", "animation-direction:reverse@hover"], "animation-direction:reverse@hover");
});

describe("animation-fill-mode (animation-fill)", () => {
  assertRule("animation-fill:none", ".animation-fill\\:none{animation-fill-mode:none;}");
  assertRule("animation-fill:forwards", ".animation-fill\\:forwards{animation-fill-mode:forwards;}");
  assertRule("animation-fill:backwards", ".animation-fill\\:backwards{animation-fill-mode:backwards;}");
  assertRule("animation-fill:both", ".animation-fill\\:both{animation-fill-mode:both;}");
  assertRule("animation-fill:inherit", ".animation-fill\\:inherit{animation-fill-mode:inherit;}");
  assertRule("animation-fill:foo", "");
  // 删除的别名 → 不再产出(v00.02)
  assertRule("animation-fill-mode:both", "");

  assertMerge(["animation-fill:none", "animation-fill:both"], "animation-fill:both");
  assertMerge(["animation-fill:none!", "animation-fill:both"], "animation-fill:none!");
  assertMerge(["animation-fill:none@hover", "animation-fill:both"], "animation-fill:none@hover animation-fill:both");
  assertMerge(["animation-fill:none@hover", "animation-fill:both@hover"], "animation-fill:both@hover");
});

describe("animation-play-state (animation-play)", () => {
  assertRule("animation-play:paused", ".animation-play\\:paused{animation-play-state:paused;}");
  assertRule("animation-play:running", ".animation-play\\:running{animation-play-state:running;}");
  assertRule("animation-play:inherit", ".animation-play\\:inherit{animation-play-state:inherit;}");
  assertRule("animation-play:foo", "");
  // 删除的别名 → 不再产出(v00.02)
  assertRule("animation-play-state:paused", "");

  assertMerge(["animation-play:running", "animation-play:paused"], "animation-play:paused");
  assertMerge(["animation-play:running!", "animation-play:paused"], "animation-play:running!");
  assertMerge(["animation-play:running@hover", "animation-play:paused"], "animation-play:running@hover animation-play:paused");
  assertMerge(["animation-play:running@hover", "animation-play:paused@hover"], "animation-play:paused@hover");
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

  for (const narrow of ["animation-range-start:[entry_10%]", "animation-range-end:[exit_90%]"]) {
    assertMerge(["animation-range:normal", narrow], `animation-range:normal ${narrow}`);
    assertMerge([narrow, "animation-range:normal"], "animation-range:normal");
  }
  assertMerge(["animation-range:normal", "animation-range:[entry_exit]"], "animation-range:[entry_exit]");
  assertMerge(["animation-range-start:[cover]", "animation-range-start:[entry_10%]"], "animation-range-start:[entry_10%]");
  assertMerge(["animation-range-end:[100%]", "animation-range-end:[exit_90%]"], "animation-range-end:[exit_90%]");
  assertMerge(["animation-range:normal!", "animation-range-start:[entry_10%]"], "animation-range:normal!");
  assertMerge(["animation-range-start:[entry_10%]", "animation-range:normal!"], "animation-range:normal!");
  assertMerge(["animation-range:normal@hover", "animation-range-start:[entry_10%]"], "animation-range:normal@hover animation-range-start:[entry_10%]");
  assertMerge(["animation-range-start:[entry_10%]@hover", "animation-range:normal@hover"], "animation-range:normal@hover");
});
