import { describe } from "bun:test";
import { assertRule } from "../testers";

// The composite filter / backdrop-filter strings re-read every sub-filter var.
const F = "var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,)";
const B = "var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,)";

describe("filter base", () => {
  assertRule("filter", `.filter{filter:${F};}`);
  assertRule("backdrop-filter", `.backdrop-filter{-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
});

describe("filter sub-filters", () => {
  assertRule("blur-2x", `.blur-2x{--T-blur:blur(0.5rem);filter:${F};}`);
  assertRule("blur-[2px]", `.blur-\\[2px\\]{--T-blur:blur(2px);filter:${F};}`);
  assertRule("brightness-50", `.brightness-50{--T-brightness:brightness(50%);filter:${F};}`);
  assertRule("contrast-125", `.contrast-125{--T-contrast:contrast(125%);filter:${F};}`);
  assertRule("grayscale", `.grayscale{--T-grayscale:grayscale(100%);filter:${F};}`);
  assertRule("grayscale-50", `.grayscale-50{--T-grayscale:grayscale(50%);filter:${F};}`);
  assertRule("hue-rotate-90", `.hue-rotate-90{--T-hue-rotate:hue-rotate(90deg);filter:${F};}`);
  assertRule("invert", `.invert{--T-invert:invert(100%);filter:${F};}`);
  assertRule("saturate-150", `.saturate-150{--T-saturate:saturate(150%);filter:${F};}`);
  assertRule("sepia", `.sepia{--T-sepia:sepia(100%);filter:${F};}`);
});

describe("backdrop sub-filters", () => {
  assertRule("backdrop-blur-3x", `.backdrop-blur-3x{--T-backdrop-blur:blur(0.75rem);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-grayscale", `.backdrop-grayscale{--T-backdrop-grayscale:grayscale(100%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
  assertRule("backdrop-opacity-50", `.backdrop-opacity-50{--T-backdrop-opacity:opacity(50%);-webkit-backdrop-filter:${B};backdrop-filter:${B};}`);
});

describe("drop-shadow", () => {
  assertRule("drop-shadow", `.drop-shadow{--T-drop-shadow:drop-shadow(0 1px 2px rgb(0 0 0 / 0.1)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.06));filter:${F};}`);
  assertRule("drop-shadow-2x", `.drop-shadow-2x{--T-drop-shadow:drop-shadow(0 1px 2px rgb(0 0 0 / 0.15));filter:${F};}`);
  assertRule("drop-shadow-[0_2px_red]", `.drop-shadow-\\[0_2px_red\\]{--T-drop-shadow:drop-shadow(0 2px red);filter:${F};}`);
});

describe("arbitrary composite", () => {
  assertRule("filter:[blur(2px)]", ".filter\\:\\[blur\\(2px\\)\\]{filter:blur(2px);}");
  assertRule("backdrop-filter:[blur(4px)]", ".backdrop-filter\\:\\[blur\\(4px\\)\\]{-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);}");
});
