import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { accessibility } from "./accessibility";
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
import { scroll } from "./scroll";
import { shadows } from "./shadow";
import { sizing } from "./sizing";
import { spacings } from "./spacings";
import { svg } from "./svg";
import { tables } from "./tables";
import { texts } from "./texts";
import { transforms } from "./transforms";
import { transitions } from "./transitions";
import { typography } from "./typography";
import { variableRules } from "./variable";

export const rules: Rule<Theme>[] = [
  //
  spacings,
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
  masks,
  optimization,
  scroll,
  shadows,
  sizing,
  svg,
  tables,
  texts,
  transforms,
  transitions,
  typography,
  variableRules,
].flat(1);
