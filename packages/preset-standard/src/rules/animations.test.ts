import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("animation (shorthand) / animation-name", () => {
  // shorthand: `none` keyword, a bare keyframes name, arbitrary shorthand, `$var`.
  assertRule("animation:none", ".animation\\:none{animation:none;}");
  assertRule("animation:spin", ".animation\\:spin{animation:spin;}");
  assertRule("animation:[spin_1s_linear_infinite]", ".animation\\:\\[spin_1s_linear_infinite\\]{animation:spin 1s linear infinite;}");
  assertRule("animation:$x", ".animation\\:\\$x{animation:var(--x);}");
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
