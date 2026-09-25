import type { Rule } from "@teacss/core";
import { routeGlobalKeywordsToExactRules } from "@teacss/rule-helpers";
import type { PresetStandardOptions, Theme } from "../types";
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
import { createShadowRules, shadows } from "./shadows";
import { sizing } from "./sizing";
import { spacing } from "./spacing";
import { speech } from "./speech";
import { svgs } from "./svgs";
import { tables } from "./tables";
import { transforms } from "./transforms";
import { transitions } from "./transitions";
import { typography } from "./typography";
import { wrapping } from "./wrapping";

export const ruleGroups = [
  ["bases", bases],
  ["spacing", spacing],
  ["sizing", sizing],
  // line-clamp provides display/overflow defaults before their focused rules.
  ["overflows", overflows],
  ["layouts", layouts],
  ["flexbox", flexbox],
  ["grids", grids],
  ["alignments", alignments],
  ["gutters", gutters],
  ["containments", containments],
  ["tables", tables],
  ["publishing", publishing],
  ["wrapping", wrapping],
  ["scrolling", scrolling],
  ["scrollbars", scrollbars],
  ["fonts", fonts],
  ["typography", typography],
  ["decorations", decorations],
  ["contents", contents],
  ["speech", speech],
  ["gradients", gradients],
  ["backgrounds", backgrounds],
  ["borders", borders],
  ["outlines", outlines],
  ["dividers", dividers],
  ["shadows", shadows],
  ["graphics", graphics],
  ["svgs", svgs],
  ["filters", filters],
  ["compositing", compositing],
  ["masking", masking],
  ["transforms", transforms],
  ["motions", motions],
  ["transitions", transitions],
  ["animations", animations],
  ["adjustments", adjustments],
  ["navigations", navigations],
] as const satisfies readonly (readonly [name: string, rules: readonly Rule<Theme>[]])[];

export const rules: Rule<Theme>[] = routeGlobalKeywordsToExactRules(ruleGroups.flatMap(([, groupRules]) => groupRules));

export function rulesForOptions(options: PresetStandardOptions): Rule<Theme>[] {
  return routeGlobalKeywordsToExactRules(ruleGroups.flatMap(([name, groupRules]) => (name === "shadows" ? createShadowRules(options) : groupRules)));
}
