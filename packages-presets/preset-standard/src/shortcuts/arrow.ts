import type { CustomShortcut } from "../types";

/** What every arrow mark shares: an `::after` box that follows the text color. */
const mark = "content:empty@::after d:inline-block@::after flex-shrink:0@::after w:2@::after h:2@::after transition-property:transform@::after transition-duration:200@::after transition:none@motion-reduce@::after";

/**
 * A stroked chevron: a square showing only its right and bottom borders, so the
 * visible ink is one corner, rotated until that corner points where the name
 * says. The corner rests pointing south-east and `rotate` turns clockwise, so
 * 45° puts it down and each further quarter turn moves it one step round.
 */
function chevron(rotation: 45 | 135 | 225 | 315): string {
  return `${mark} border-style:solid@::after border-t-width:0@::after border-l-width:0@::after border-r-width:2@::after border-b-width:2@::after border-color:current@::after rotate:${rotation}@::after`;
}

/**
 * A solid triangle: the same box filled and clipped to three corners. `clip-path`
 * rather than the zero-size border trick, so `w` and `h` still mean the mark's
 * size and `bg-color` still means its color — the two families then compose with
 * the same utilities.
 */
function triangle(polygon: string): string {
  return `${mark} bg-color:current@::after clip-path:[polygon(${polygon})]@::after`;
}

/**
 * `d:inline-block` is what makes either mark sizeable on any host. The reference
 * this follows omits it because its host is always a flex container, where the
 * pseudo-element is blockified anyway; without it an arrow on an ordinary inline
 * host renders nothing at all.
 *
 * Neither family carries spacing, opacity, or a color of its own — the mark
 * takes the surrounding text color, and ordinary utilities own the rest, the way
 * the preset's other shortcuts leave it. `transition-property:transform` covers
 * `rotate` here, so a state that re-rotates a mark animates, and `motion-reduce`
 * turns that off.
 */
export const arrowShortcuts: CustomShortcut[] = [
  ["chevron-up", chevron(225)],
  ["chevron-down", chevron(45)],
  ["chevron-left", chevron(135)],
  ["chevron-right", chevron(315)],
  ["triangle-up", triangle("50%_0,100%_100%,0_100%")],
  ["triangle-down", triangle("0_0,100%_0,50%_100%")],
  ["triangle-left", triangle("0_50%,100%_0,100%_100%")],
  ["triangle-right", triangle("0_0,100%_50%,0_100%")],
];
