import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { accessibility } from "./accessibility";
import { animations } from "./animations";
import { backgrounds } from "./backgrounds";
import { borders } from "./borders";
import { colorRules } from "./colors";
import { effects } from "./effects";
import { filters } from "./filters";
import { flexbox } from "./flexbox";
import { fonts } from "./fonts";
import { gradients } from "./gradients";
import { interactivity } from "./interactivity";
import { layouts } from "./layouts";
import { maskGradients } from "./mask-gradients";
import { optimization } from "./optimization";
import { scroll } from "./scroll";
import { sizing } from "./sizing";
import { spacings } from "./spacings";
import { svg } from "./svg";
import { tables } from "./tables";
import { transforms } from "./transforms";
import { transitions } from "./transitions";
import { typography } from "./typography";
import { variableRules } from "./variable";

export const rules: Rule<Theme>[] = [
  //
  spacings,
  colorRules,
  accessibility,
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
  optimization,
  scroll,
  sizing,
  svg,
  tables,
  transforms,
  transitions,
  typography,
  variableRules,
].flat(1);
