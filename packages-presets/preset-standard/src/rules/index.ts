import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { adjustments } from "./adjustments";
import { alignments } from "./alignments";
import { animations } from "./animations";
import { backgrounds } from "./backgrounds";
import { bases } from "./bases";
import { borders } from "./borders";
import { compositing } from "./compositing";
import { containments } from "./containments";
import { contents } from "./contents";
import { decorations } from "./decorations";
import { dividers } from "./dividers";
import { filters } from "./filters";
import { flexbox } from "./flexbox";
import { fonts } from "./fonts";
import { gradients } from "./gradients";
import { graphics } from "./graphics";
import { grids } from "./grids";
import { gutters } from "./gutters";
import { layouts } from "./layouts";
import { masking } from "./masking";
import { motions } from "./motions";
import { navigations } from "./navigations";
import { outlines } from "./outlines";
import { overflows } from "./overflows";
import { publishing } from "./publishing";
import { scrollbars } from "./scrollbars";
import { scrolling } from "./scrolling";
import { shadows } from "./shadows";
import { sizing } from "./sizing";
import { spacing } from "./spacing";
import { speech } from "./speech";
import { svgs } from "./svgs";
import { tables } from "./tables";
import { transforms } from "./transforms";
import { transitions } from "./transitions";
import { typography } from "./typography";
import { wrapping } from "./wrapping";

export {
  adjustments,
  alignments,
  animations,
  backgrounds,
  bases,
  borders,
  compositing,
  containments,
  contents,
  decorations,
  dividers,
  filters,
  flexbox,
  fonts,
  gradients,
  graphics,
  grids,
  gutters,
  layouts,
  masking,
  motions,
  navigations,
  outlines,
  overflows,
  publishing,
  scrollbars,
  scrolling,
  shadows,
  sizing,
  spacing,
  speech,
  svgs,
  tables,
  transforms,
  transitions,
  typography,
  wrapping,
};

export const rules: Rule<Theme>[] = [
  bases,
  spacing,
  sizing,
  layouts,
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
  gradients,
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
