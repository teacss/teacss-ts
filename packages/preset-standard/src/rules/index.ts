import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { accessibility } from "./accessibility";
import { colorRules } from "./colors";
import { interactivity } from "./interactivity";
import { optimization } from "./optimization";
import { scroll } from "./scroll";
import { spacings } from "./spacings";
import { variableRules } from "./variable";

export const rules: Rule<Theme>[] = [
  //
  spacings,
  colorRules,
  accessibility,
  interactivity,
  optimization,
  scroll,
  variableRules,
].flat(1);
