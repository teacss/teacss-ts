import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { a11y } from "./a11y";
import { alignments } from "./alignments";
import { animations } from "./animations";
import { backgrounds } from "./backgrounds";
import { borders } from "./borders";
import { compositing } from "./compositing";
import { containment } from "./containment";
import { display } from "./display";
import { filters } from "./filters";
import { flexbox } from "./flexbox";
import { fonts } from "./fonts";
import { grid } from "./grid";
import { interactivity } from "./interactivity";
import { layout } from "./layout";
import { listsAndCounters } from "./lists-and-counters";
import { masking } from "./masking";
import { positioning } from "./positioning";
import { rendering } from "./rendering";
import { scrolling } from "./scrolling";
import { shadows } from "./shadows";
import { sizing } from "./sizing";
import { spacing } from "./spacing";
import { svg } from "./svg";
import { tables } from "./tables";
import { text } from "./text";
import { transforms } from "./transforms";
import { transitions } from "./transitions";
import { typography } from "./typography";
import { variables } from "./variables";

// Aggregated in the v00.31 29-group order (mirrors the Storybook gallery).
export const rules: Rule<Theme>[] = [
  variables,
  spacing,
  sizing,
  display,
  positioning,
  flexbox,
  grid,
  alignments,
  layout,
  containment,
  fonts,
  typography,
  text,
  listsAndCounters,
  backgrounds,
  borders,
  shadows,
  filters,
  compositing,
  masking,
  transforms,
  transitions,
  animations,
  scrolling,
  tables,
  interactivity,
  svg,
  rendering,
  a11y,
].flat(1);
