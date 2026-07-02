import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { a11y as a11yRules } from "./a11y";
import { alignments as alignmentRules } from "./alignments";
import { animations as animationRules } from "./animations";
import { backgrounds as backgroundRules } from "./backgrounds";
import { borders as borderRules } from "./borders";
import { compositing as compositingRules } from "./compositing";
import { containment as containmentRules } from "./containment";
import { counters as counterRules } from "./counters";
import { filters as filterRules } from "./filters";
import { flexbox as flexboxRules } from "./flexbox";
import { fonts as fontRules } from "./fonts";
import { gaps as gapRules } from "./gaps";
import { grid as gridRules } from "./grid";
import { interactivity as interactivityRules } from "./interactivity";
import { layout as layoutRules } from "./layout";
import { masking as maskingRules } from "./masking";
import { positioning as positioningRules } from "./positioning";
import { rendering as renderingRules } from "./rendering";
import { scrolling as scrollingRules } from "./scrolling";
import { shadows as shadowRules } from "./shadows";
import { sizing as sizingRules } from "./sizing";
import { spacing as spacingRules } from "./spacing";
import { speech as speechRules } from "./speech";
import { svg as svgRules } from "./svg";
import { tables as tableRules } from "./tables";
import { text as textRules } from "./text";
import { transforms as transformRules } from "./transforms";
import { transitions as transitionRules } from "./transitions";
import { typography as typographyRules } from "./typography";
import { variable as variableRules } from "./variable";

export const bases: Rule<Theme>[] = variableRules;
export const spacing: Rule<Theme>[] = spacingRules;
export const sizing: Rule<Theme>[] = sizingRules;
export const layouts: Rule<Theme>[] = positioningRules;
export const anchors: Rule<Theme>[] = [];
export const flexbox: Rule<Theme>[] = flexboxRules;
export const grids: Rule<Theme>[] = gridRules;
export const alignments: Rule<Theme>[] = alignmentRules;
export const gutters: Rule<Theme>[] = gapRules;
export const containments: Rule<Theme>[] = containmentRules;
export const tables: Rule<Theme>[] = tableRules;
export const fragmentation: Rule<Theme>[] = layoutRules;
export const publishing: Rule<Theme>[] = [];
export const shapes: Rule<Theme>[] = [];
export const exclusions: Rule<Theme>[] = [];
export const overflows: Rule<Theme>[] = [];
export const scrolling: Rule<Theme>[] = scrollingRules;
export const scrollbars: Rule<Theme>[] = [];
export const timelines: Rule<Theme>[] = [];
export const fonts: Rule<Theme>[] = fontRules;
export const paragraphs: Rule<Theme>[] = typographyRules;
export const textflow: Rule<Theme>[] = [];
export const characters: Rule<Theme>[] = [];
export const hyphenation: Rule<Theme>[] = [];
export const inlineflow: Rule<Theme>[] = [];
export const decorations: Rule<Theme>[] = textRules;
export const writing: Rule<Theme>[] = [];
export const contents: Rule<Theme>[] = counterRules;
export const speech: Rule<Theme>[] = speechRules;
export const backgrounds: Rule<Theme>[] = backgroundRules;
export const gradients: Rule<Theme>[] = [];
export const borders: Rule<Theme>[] = borderRules;
export const outlines: Rule<Theme>[] = [];
export const dividers: Rule<Theme>[] = [];
export const shadows: Rule<Theme>[] = shadowRules;
export const framing: Rule<Theme>[] = [];
export const rendering: Rule<Theme>[] = renderingRules;
export const svgs: Rule<Theme>[] = svgRules;
export const filters: Rule<Theme>[] = filterRules;
export const compositing: Rule<Theme>[] = compositingRules;
export const masking: Rule<Theme>[] = maskingRules;
export const transforms: Rule<Theme>[] = transformRules;
export const motions: Rule<Theme>[] = [];
export const transitions: Rule<Theme>[] = transitionRules;
export const animations: Rule<Theme>[] = animationRules;
export const interactivity: Rule<Theme>[] = interactivityRules;
export const adjustments: Rule<Theme>[] = a11yRules;
export const navigations: Rule<Theme>[] = [];

export const rules: Rule<Theme>[] = [
  bases,
  spacing,
  sizing,
  layouts,
  anchors,
  flexbox,
  grids,
  alignments,
  gutters,
  containments,
  tables,
  fragmentation,
  publishing,
  shapes,
  exclusions,
  overflows,
  scrolling,
  scrollbars,
  timelines,
  fonts,
  paragraphs,
  textflow,
  characters,
  hyphenation,
  inlineflow,
  decorations,
  writing,
  contents,
  speech,
  backgrounds,
  gradients,
  borders,
  outlines,
  dividers,
  shadows,
  framing,
  rendering,
  svgs,
  filters,
  compositing,
  masking,
  transforms,
  motions,
  transitions,
  animations,
  interactivity,
  adjustments,
  navigations,
].flat(1);
