import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { a11y } from "./a11y";
import { alignments } from "./alignments";
import { animations } from "./animations";
import { backgrounds } from "./backgrounds";
import { borders } from "./borders";
import { compositing } from "./compositing";
import { containment } from "./containment";
import { counters } from "./counters";
import { filters } from "./filters";
import { flexbox } from "./flexbox";
import { fonts } from "./fonts";
import { gaps } from "./gaps";
import { grid } from "./grid";
import { interactivity } from "./interactivity";
import { layout } from "./layout";
import { masking } from "./masking";
import { positioning } from "./positioning";
import { rendering } from "./rendering";
import { scrolling } from "./scrolling";
import { shadows } from "./shadows";
import { sizing } from "./sizing";
import { spacing } from "./spacing";
import { speech } from "./speech";
import { svg } from "./svg";
import { tables } from "./tables";
import { text } from "./text";
import { transforms } from "./transforms";
import { transitions } from "./transitions";
import { typography } from "./typography";
import { variable } from "./variable";

// Aggregated in the v00.31 28-group order (mirrors the Storybook gallery).
export const rules: Rule<Theme>[] = [
  variable,
  spacing,
  sizing,
  positioning,
  flexbox,
  gaps,
  grid,
  alignments,
  layout,
  containment,
  fonts,
  typography,
  text,
  counters,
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
  speech,
  a11y,
].flat(1);
