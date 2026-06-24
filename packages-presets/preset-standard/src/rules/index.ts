import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { animations } from "./animations";
import { gradients } from "./background-gradients";
import { backgrounds } from "./backgrounds";
import { borders } from "./borders";
import { effects } from "./effects";
import { filters } from "./filters";
import { flexbox } from "./flexbox";
import { fonts } from "./fonts";
import { interactivity } from "./interactivity";
import { layouts } from "./layouts";
import { maskGradients } from "./mask-gradients";
import { masks } from "./masks";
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
  effects,
  filters,
  flexbox,
  fonts,
  gradients,
  interactivity,
  layouts,
  maskGradients,
  masks,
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
