import type { CustomShortcut } from "../types";

/**
 * A chevron drawn on `::after`: a square showing only its right and bottom
 * borders, so the visible ink is one corner, rotated until that corner points
 * where the name says. The corner rests pointing south-east, and `rotate`
 * turns clockwise, so 45° puts it down and each further quarter turn moves it
 * one step round — 135° left, 225° up, 315° right.
 *
 * `d:inline-block` is what makes the square sizeable on any host. The reference
 * this follows omits it because its host is always a flex container, where the
 * pseudo-element is blockified anyway; without it a chevron on an ordinary
 * inline host renders nothing at all.
 *
 * The mark carries no spacing, opacity, or color of its own — `border-color`
 * takes the surrounding text color, and ordinary utilities own the rest, the
 * way the preset's other shortcuts leave it. `transition-property:transform`
 * covers `rotate` here, so re-rotating the chevron under a state animates, and
 * `motion-reduce` turns that off.
 */
function chevron(rotation: 45 | 135 | 225 | 315): string {
  return `content:empty@::after d:inline-block@::after flex-shrink:0@::after w:2@::after h:2@::after border-style:solid@::after border-t-width:0@::after border-l-width:0@::after border-r-width:2@::after border-b-width:2@::after border-color:current@::after rotate:${rotation}@::after transition-property:transform@::after transition-duration:200@::after transition:none@motion-reduce@::after`;
}

export const chevronShortcuts: CustomShortcut[] = [
  ["chevron-up", chevron(225)],
  ["chevron-down", chevron(45)],
  ["chevron-left", chevron(135)],
  ["chevron-right", chevron(315)],
];
