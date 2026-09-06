import { expect, test } from "bun:test";
import { shortcuts } from "../src/index";

const shortcutNames = shortcuts.flatMap(([matcher]) => (typeof matcher === "string" ? [matcher] : []));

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

test("component direction modifiers other than popover use explicit words", () => {
  expect(shortcutNames.filter((name) => EXPLICIT_DIRECTION_MODIFIERS.includes(name)).sort()).toEqual(EXPLICIT_DIRECTION_MODIFIERS);
  expect(shortcutNames.filter((name) => ABBREVIATED_DIRECTION_MODIFIERS.includes(name))).toEqual([]);
  expect(shortcutNames.includes("tooltip-content--start")).toEqual(false);
  expect(shortcutNames.includes("tooltip-content--end")).toEqual(false);
});

test("popover placements use only Standard's compact logical directions", () => {
  expect(shortcutNames.filter((name) => name.startsWith("popover-content--")).sort()).toEqual([
    "popover-content--e",
    "popover-content--en",
    "popover-content--eu",
    "popover-content--n",
    "popover-content--ne",
    "popover-content--ns",
    "popover-content--s",
    "popover-content--sn",
    "popover-content--su",
    "popover-content--u",
    "popover-content--ue",
    "popover-content--us",
  ]);
});
