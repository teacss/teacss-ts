import { expect, test } from "bun:test";
import { shortcuts } from "../src/index";

const shortcutNames = shortcuts.flatMap(([matcher]) => (typeof matcher === "string" ? [matcher] : []));

test("avatar, stat and keyboard collections use plural names", () => {
  expect(shortcutNames.includes("avatars")).toEqual(true);
  expect(shortcutNames.includes("stats")).toEqual(true);
  expect(shortcutNames.includes("kbds")).toEqual(true);
  expect(shortcutNames.includes("avatar-group")).toEqual(false);
  expect(shortcutNames.includes("stat-group")).toEqual(false);
  expect(shortcutNames.includes("kbd-group")).toEqual(false);
});

const EXPLICIT_DIRECTION_MODIFIERS = [
  "carousel--vertical",
  "carousel-control--start",
  "carousel-control--end",
  "carousel-control--top",
  "carousel-control--bottom",
  "chat--start",
  "chat--end",
  "divider--block",
  "dropdown--end",
  "dropdown--top",
  "indicator-item--start",
  "indicator-item--end",
  "indicator-item--top",
  "indicator-item--bottom",
  "join--block",
  "menu--horizontal",
  "popover-content--block-start",
  "popover-content--block-start-inline-start",
  "popover-content--block-start-inline-end",
  "popover-content--inline-end",
  "popover-content--inline-end-block-start",
  "popover-content--inline-end-block-end",
  "popover-content--block-end",
  "popover-content--block-end-inline-start",
  "popover-content--block-end-inline-end",
  "popover-content--inline-start",
  "popover-content--inline-start-block-start",
  "popover-content--inline-start-block-end",
  "range--vertical",
  "sheet--block-start",
  "sheet--inline-end",
  "sheet--block-end",
  "sheet--inline-start",
  "stats--vertical",
  "stats--horizontal",
  "steps--vertical",
  "tab-list--vertical",
  "timeline--vertical",
  "toast--top",
  "toast--bottom",
  "tooltip-content--top",
  "tooltip-content--bottom",
  "tooltip-content--inline-start",
  "tooltip-content--inline-end",
].sort();

const ABBREVIATED_DIRECTION_MODIFIERS = [
  "carousel--y",
  "carousel-control--s",
  "carousel-control--e",
  "carousel-control--t",
  "carousel-control--b",
  "chat--s",
  "chat--e",
  "divider--c",
  "dropdown--e",
  "dropdown--t",
  "indicator-item--s",
  "indicator-item--e",
  "indicator-item--t",
  "indicator-item--b",
  "join--c",
  "menu--a",
  "popover-content--u",
  "popover-content--us",
  "popover-content--ue",
  "popover-content--e",
  "popover-content--eu",
  "popover-content--en",
  "popover-content--n",
  "popover-content--ns",
  "popover-content--ne",
  "popover-content--s",
  "popover-content--su",
  "popover-content--sn",
  "range--y",
  "sheet--u",
  "sheet--e",
  "sheet--n",
  "sheet--s",
  "stats--c",
  "stats--a",
  "steps--c",
  "tab-list--c",
  "timeline--c",
  "toast--t",
  "toast--b",
  "tooltip-content--t",
  "tooltip-content--b",
  "tooltip-content--s",
  "tooltip-content--e",
];

test("component direction modifiers use explicit words", () => {
  expect(shortcutNames.filter((name) => EXPLICIT_DIRECTION_MODIFIERS.includes(name)).sort()).toEqual(EXPLICIT_DIRECTION_MODIFIERS);
  expect(shortcutNames.filter((name) => ABBREVIATED_DIRECTION_MODIFIERS.includes(name))).toEqual([]);
  expect(shortcutNames.includes("tooltip-content--start")).toEqual(false);
  expect(shortcutNames.includes("tooltip-content--end")).toEqual(false);
});
