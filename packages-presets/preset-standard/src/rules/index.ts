import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { animations } from "./animations";
import { backgrounds } from "./backgrounds";
import { borders } from "./borders";
import { compositing } from "./compositing";
import { alignments } from "./alignments";
import { filters } from "./filters";
import { flexbox } from "./flexbox";
import { fonts } from "./fonts";
import { grid } from "./grid";
import { interactivity } from "./interactivity";
import { layouts } from "./layouts";
import { masking } from "./masking";
import { optimization } from "./optimization";
import { scrolling } from "./scrolling";
import { shadows } from "./shadows";
import { sizing } from "./sizing";
import { spacing } from "./spacing";
import { svg } from "./svg";
import { tables } from "./tables";
import { texts } from "./texts";
import { transforms } from "./transforms";
import { transitions } from "./transitions";
import { typography } from "./typography";
import { variables } from "./variables";

export const rules: Rule<Theme>[] = [
  //
  spacing,
  animations,
  backgrounds,
  borders,
  compositing,
  filters,
  flexbox,
  grid,
  alignments,
  fonts,
  interactivity,
  layouts,
  masking,
  optimization,
  scrolling,
  shadows,
  sizing,
  svg,
  tables,
  texts,
  transforms,
  transitions,
  typography,
  variables,
].flat(1);
