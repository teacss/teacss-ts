import type { Rule } from "@teacss/core";
import type { Theme } from "../types";
import { accessibility } from "./accessibility";
import { interactivity } from "./interactivity";
import { spacings } from "./spacings";

export const rules: Rule<Theme>[] = [
  //
  spacings,
  accessibility,
  interactivity,
].flat(1);
