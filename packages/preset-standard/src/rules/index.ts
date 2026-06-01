import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { accessibility } from "./accessibility";
import { colorRules } from "./colors";
import { interactivity } from "./interactivity";
import { optimization } from "./optimization";
import { spacings } from "./spacings";
import { themeVarRules } from "./theme-var";

export const rules: Rule<Theme>[] = [
  //
  spacings,
  colorRules,
  accessibility,
  interactivity,
  optimization,
  themeVarRules,
].flat(1);
