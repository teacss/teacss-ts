import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("animation shorthand / name", () => {
  assertRule("animation:none", ".animation\\:none{animation:none;}");
  assertRule("animation:spin", ".animation\\:spin{animation:spin;}");
  assertRule("animation:[spin_1s_linear_infinite]", ".animation\\:\\[spin_1s_linear_infinite\\]{animation:spin 1s linear infinite;}");
  assertRule("animation-name:spin", ".animation-name\\:spin{animation-name:spin;}");
});

describe("animation timing properties", () => {
  assertRule("animation-duration:1s", ".animation-duration\\:1s{animation-duration:1s;}");
  assertRule("animation-duration:[2000ms]", ".animation-duration\\:\\[2000ms\\]{animation-duration:2000ms;}");
  assertRule("animation-delay:100", ".animation-delay\\:100{animation-delay:100ms;}");
  assertRule("animation-timing:linear", ".animation-timing\\:linear{animation-timing-function:linear;}");
  assertRule("animation-timing:[ease-in-out]", ".animation-timing\\:\\[ease-in-out\\]{animation-timing-function:ease-in-out;}");
  assertRule("animation-timing:foo", ""); // non-whitelisted bare token rejected (no blind pass-through)
  assertRule("animation-count:3", ".animation-count\\:3{animation-iteration-count:3;}");
  assertRule("animation-count:infinite", ".animation-count\\:infinite{animation-iteration-count:infinite;}");
  // full CSS property-name prefixes (alongside the abbrevs)
  assertRule("animation-timing-function:linear", ".animation-timing-function\\:linear{animation-timing-function:linear;}");
  assertRule("animation-iteration-count:infinite", ".animation-iteration-count\\:infinite{animation-iteration-count:infinite;}");
});

describe("animation direction / fill-mode / play-state (full name + abbrev)", () => {
  assertRule("animation-direction:reverse", ".animation-direction\\:reverse{animation-direction:reverse;}");
  assertRule("animation-direction:alternate-reverse", ".animation-direction\\:alternate-reverse{animation-direction:alternate-reverse;}");
  assertRule("animation-fill:forwards", ".animation-fill\\:forwards{animation-fill-mode:forwards;}");
  assertRule("animation-fill:both", ".animation-fill\\:both{animation-fill-mode:both;}");
  assertRule("animation-fill-mode:both", ".animation-fill-mode\\:both{animation-fill-mode:both;}");
  assertRule("animation-play:paused", ".animation-play\\:paused{animation-play-state:paused;}");
  assertRule("animation-play:running", ".animation-play\\:running{animation-play-state:running;}");
  assertRule("animation-play-state:paused", ".animation-play-state\\:paused{animation-play-state:paused;}");
});

describe("W3C: global keywords", () => {
  assertRule("animation-direction:inherit", ".animation-direction\\:inherit{animation-direction:inherit;}");
  assertRule("animation-fill:inherit", ".animation-fill\\:inherit{animation-fill-mode:inherit;}");
  assertRule("animation-duration:inherit", ".animation-duration\\:inherit{animation-duration:inherit;}");
});
