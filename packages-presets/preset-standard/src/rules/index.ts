import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { adjustments as adjustmentRules } from "./adjustments";
import { alignments as alignmentRules } from "./alignments";
import { anchors as anchorRules } from "./anchors";
import { animations as animationRules } from "./animations";
import { backgrounds as backgroundRules } from "./backgrounds";
import { bases as baseRules } from "./bases";
import { borders as borderRules } from "./borders";
import { compositing as compositingRules } from "./compositing";
import { containments as containmentRules } from "./containments";
import { contents as contentRules } from "./contents";
import { decorations as decorationRules } from "./decorations";
import { dividers as dividerRules } from "./dividers";
import { filters as filterRules } from "./filters";
import { flexbox as flexboxRules } from "./flexbox";
import { fonts as fontRules } from "./fonts";
import { graphics as graphicRules } from "./graphics";
import { grids as gridRules } from "./grids";
import { gutters as gutterRules } from "./gutters";
import { layouts as layoutRules } from "./layouts";
import { masking as maskingRules } from "./masking";
import { motions as motionRules } from "./motions";
import { navigations as navigationRules } from "./navigations";
import { outlines as outlineRules } from "./outlines";
import { overflows as overflowRules } from "./overflows";
import { publishing as publishingRules } from "./publishing";
import { scrollbars as scrollbarRules } from "./scrollbars";
import { scrolling as scrollingRules } from "./scrolling";
import { shadows as shadowRules } from "./shadows";
import { sizing as sizingRules } from "./sizing";
import { spacing as spacingRules } from "./spacing";
import { speech as speechRules } from "./speech";
import { svgs as svgRules } from "./svgs";
import { tables as tableRules } from "./tables";
import { transforms as transformRules } from "./transforms";
import { transitions as transitionRules } from "./transitions";
import { typography as typographyRules } from "./typography";
import { wrapping as wrappingRules } from "./wrapping";

export const bases: Rule<Theme>[] = baseRules;
export const spacing: Rule<Theme>[] = spacingRules;
export const sizing: Rule<Theme>[] = sizingRules;
export const layouts: Rule<Theme>[] = layoutRules;
export const anchors: Rule<Theme>[] = anchorRules;
export const flexbox: Rule<Theme>[] = flexboxRules;
export const grids: Rule<Theme>[] = gridRules;
export const alignments: Rule<Theme>[] = alignmentRules;
export const gutters: Rule<Theme>[] = gutterRules;
export const containments: Rule<Theme>[] = containmentRules;
export const tables: Rule<Theme>[] = tableRules;
export const publishing: Rule<Theme>[] = publishingRules;
export const wrapping: Rule<Theme>[] = wrappingRules;
export const overflows: Rule<Theme>[] = overflowRules;
export const scrolling: Rule<Theme>[] = scrollingRules;
export const scrollbars: Rule<Theme>[] = scrollbarRules;
export const fonts: Rule<Theme>[] = fontRules;
export const typography: Rule<Theme>[] = typographyRules;
export const decorations: Rule<Theme>[] = decorationRules;
export const contents: Rule<Theme>[] = contentRules;
export const speech: Rule<Theme>[] = speechRules;
export const backgrounds: Rule<Theme>[] = backgroundRules;
export const borders: Rule<Theme>[] = borderRules;
export const outlines: Rule<Theme>[] = outlineRules;
export const dividers: Rule<Theme>[] = dividerRules;
export const shadows: Rule<Theme>[] = shadowRules;
export const graphics: Rule<Theme>[] = graphicRules;
export const svgs: Rule<Theme>[] = svgRules;
export const filters: Rule<Theme>[] = filterRules;
export const compositing: Rule<Theme>[] = compositingRules;
export const masking: Rule<Theme>[] = maskingRules;
export const transforms: Rule<Theme>[] = transformRules;
export const motions: Rule<Theme>[] = motionRules;
export const transitions: Rule<Theme>[] = transitionRules;
export const animations: Rule<Theme>[] = animationRules;
export const adjustments: Rule<Theme>[] = adjustmentRules;
export const adjustment: Rule<Theme>[] = adjustments;
export const interactivity: Rule<Theme>[] = adjustments;
export const navigations: Rule<Theme>[] = navigationRules;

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
  publishing,
  wrapping,
  overflows,
  scrolling,
  scrollbars,
  fonts,
  typography,
  decorations,
  contents,
  speech,
  backgrounds,
  borders,
  outlines,
  dividers,
  shadows,
  graphics,
  svgs,
  filters,
  compositing,
  masking,
  transforms,
  motions,
  transitions,
  animations,
  adjustments,
  navigations,
].flat(1);
